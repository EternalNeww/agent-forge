import { createHash } from "crypto";
import { eq } from "drizzle-orm";
import { renderAgentFile } from "@/lib/agent-file";
import { getDb } from "@/lib/db/client";
import { loadEnvFiles } from "@/lib/db/load-env";
import { agents, copyEvents, likes, users } from "@/lib/db/schema";
import { seedAgents } from "@/lib/data/mock-seed";

loadEnvFiles();

function copiesFor(stars: number, forks: number) {
  return Math.round(stars * 1.8 + forks * 4);
}

async function main() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL manquant.");
    process.exit(1);
  }

  const authors = new Map(seedAgents.map((agent) => [agent.author.id, agent.author]));
  for (const author of authors.values()) {
    await db
      .insert(users)
      .values({
        id: author.id,
        githubId: author.githubId ?? author.id,
        username: author.username,
        name: author.username,
        avatarUrl: author.avatarUrl,
      })
      .onConflictDoNothing({ target: users.githubId });
  }

  const ordered = [...seedAgents].sort((a, b) => Number(Boolean(a.parentId)) - Number(Boolean(b.parentId)));
  for (const agent of ordered) {
    const content = renderAgentFile({
      name: agent.name,
      slug: agent.slug,
      description: agent.shortDescription,
      tags: agent.tags,
      tools: agent.tools,
      models: agent.models,
      version: agent.version,
      license: "MIT",
      body: agent.longDescription,
    });
    await db
      .insert(agents)
      .values({
        id: agent.id,
        slug: agent.slug,
        name: agent.name,
        description: agent.shortDescription,
        content,
        contentHash: createHash("sha256").update(content).digest("hex"),
        tags: agent.tags,
        tools: agent.tools,
        models: agent.models,
        authorId: agent.authorId,
        parentId: agent.parentId,
        copiesCount: copiesFor(agent.stars, agent.forks),
        forksCount: agent.forks,
        likesCount: agent.stars,
        views: agent.views,
        verified: true,
        suspicious: false,
        license: "MIT",
        version: agent.version,
        createdAt: new Date(agent.createdAt),
        updatedAt: new Date(agent.updatedAt),
      })
      .onConflictDoNothing({ target: agents.slug });
  }

  const authorIds = [...authors.keys()];
  const now = Date.now();
  for (const agent of seedAgents) {
    const [existingCopy] = await db.select({ id: copyEvents.id }).from(copyEvents).where(eq(copyEvents.agentId, agent.id)).limit(1);
    if (!existingCopy && copiesFor(agent.stars, agent.forks) > 0) {
      const events = [
        ...Array.from({ length: 6 }, (_, index) => ({
          agentId: agent.id,
          createdAt: new Date(now - (index + 1) * 20 * 60 * 60 * 1000),
          ipHash: null,
        })),
        ...Array.from({ length: 8 }, (_, index) => ({
          agentId: agent.id,
          createdAt: new Date(now - (8 + index) * 24 * 60 * 60 * 1000),
          ipHash: null,
        })),
      ];
      await db.insert(copyEvents).values(events);
    }

    const [existingLike] = await db.select({ userId: likes.userId }).from(likes).where(eq(likes.agentId, agent.id)).limit(1);
    if (!existingLike) {
      const likers = authorIds.filter((id) => id !== agent.authorId).slice(0, 3);
      if (likers.length) {
        await db.insert(likes).values(
          likers.map((userId, index) => ({
            userId,
            agentId: agent.id,
            createdAt: new Date(now - (index < 2 ? 2 : 12) * 24 * 60 * 60 * 1000),
          })),
        );
      }
    }
  }

  console.log(`Seed terminé : ${authors.size} auteurs, ${seedAgents.length} agents.`);
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
