import { cache } from "react";
import { auth } from "@/auth";
import type { CurrentUser } from "@/lib/data/types";
import { upsertGithubUser } from "@/lib/db/users";

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!process.env.AUTH_SECRET) return null;
  const session = await auth();
  const sessionUser = session?.user;
  if (!sessionUser?.githubId) return null;

  const saved = process.env.DATABASE_URL
    ? await upsertGithubUser({
        githubId: sessionUser.githubId,
        username: sessionUser.username || "utilisateur",
        name: sessionUser.name ?? null,
        avatarUrl: sessionUser.image ?? null,
      })
    : null;

  return {
    id: saved?.id || sessionUser.id,
    email: sessionUser.email ?? null,
    username: saved?.username || sessionUser.username || "utilisateur",
    avatarUrl: saved?.avatarUrl ?? sessionUser.image ?? null,
    githubId: sessionUser.githubId,
  };
});
