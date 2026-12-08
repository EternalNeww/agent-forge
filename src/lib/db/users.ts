import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";

function cleanUsername(value: string) {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  return cleaned.length >= 2 ? cleaned : "utilisateur";
}

function uniqueViolation(error: unknown) {
  if (typeof error === "object" && error && "code" in error && error.code === "23505") return true;
  if (typeof error === "object" && error && "cause" in error) return uniqueViolation(error.cause);
  return false;
}

export async function getGithubUser(githubId: string) {
  const db = getDb();
  if (!db) return null;
  const [user] = await db.select().from(users).where(eq(users.githubId, githubId)).limit(1);
  return user ?? null;
}

export async function upsertGithubUser(input: {
  githubId: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
}) {
  const db = getDb();
  if (!db) return null;
  const [existing] = await db.select().from(users).where(eq(users.githubId, input.githubId)).limit(1);
  if (existing) {
    await db.update(users).set({ name: input.name, avatarUrl: input.avatarUrl }).where(eq(users.id, existing.id));
    return { ...existing, name: input.name, avatarUrl: input.avatarUrl };
  }

  const base = cleanUsername(input.username);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const username = attempt === 0 ? base : `${base.slice(0, 28)}-${attempt + 1}`;
    try {
      const [created] = await db
        .insert(users)
        .values({
          githubId: input.githubId,
          username,
          name: input.name,
          avatarUrl: input.avatarUrl,
        })
        .returning();
      return created ?? null;
    } catch (error) {
      if (!uniqueViolation(error)) throw error;
    }
  }
  return null;
}
