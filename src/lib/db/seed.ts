import { createHash } from "crypto";
import { and, eq, inArray, notInArray } from "drizzle-orm";
import { flattenModels, flattenTools, parseBuild, renderBuild } from "@/lib/build-spec";
import { getDb } from "@/lib/db/client";
import { loadEnvFiles } from "@/lib/db/load-env";
import { agentLinks, agents, copyEvents, likes, users } from "@/lib/db/schema";
import { demoBuilds, demoProfiles } from "@/lib/data/demo-builds";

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

  for (const author of demoProfiles) {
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

  const slugs = demoBuilds.map((demo) => demo.source.slug);
  await db.delete(agents).where(and(inArray(agents.authorId, demoProfiles.map((author) => author.id)), notInArray(agents.slug, slugs)));

  const savedIds = new Map<string, string>();
  const ordered = [...demoBuilds].sort((a, b) => Number(Boolean(a.parentId)) - Number(Boolean(b.parentId)));
  for (const demo of ordered) {
    const content = renderBuild(demo.source);
    const parsed = parseBuild(content);
    if (!parsed.file || parsed.errors.length) {
      throw new Error(`${demo.source.slug}: ${parsed.errors.map((issue) => issue.message).join(" | ")}`);
    }
    const file = parsed.file;
    const spec = {
      name: file.name,
      description: file.summary,
      content,
      contentHash: createHash("sha256").update(content).digest("hex"),
      tags: file.tags,
      tools: flattenTools(file),
      models: flattenModels(file),
      license: file.license,
      version: file.version,
      category: file.category,
      notes: file.notes,
      agentsSpec: file.agents,
      integrations: file.agents.flatMap((agent) => [...agent.mcpServers, ...agent.integrations]),
      connections: file.connections,
      schedule: file.schedule,
      workflow: file.workflow,
      setup: file.setup,
      exampleRun: file.exampleRun,
      skills: file.skills,
      routines: file.routines,
      completenessScore: file.score,
      verified: file.score === 100,
      updatedAt: new Date(),
    };
    let parentId: string | null = null;
    if (demo.parentId) {
      const parent = demoBuilds.find((item) => item.id === demo.parentId);
      if (parent) parentId = savedIds.get(parent.source.slug) ?? null;
    }
    const [existing] = await db.select({ id: agents.id }).from(agents).where(eq(agents.slug, file.slug)).limit(1);
    let savedId = existing?.id;
    if (savedId) {
      await db.update(agents).set(parentId ? { ...spec, parentId } : spec).where(eq(agents.id, savedId));
    } else {
      const [taken] = await db.select({ id: agents.id }).from(agents).where(eq(agents.id, demo.id)).limit(1);
      const [created] = await db
        .insert(agents)
        .values({
          ...(taken ? {} : { id: demo.id }),
          slug: file.slug,
          authorId: demo.author.id,
          parentId,
          copiesCount: copiesFor(demo.stars, demo.forks),
          forksCount: demo.forks,
          likesCount: demo.stars,
          views: demo.views,
          suspicious: false,
          createdAt: new Date(demo.createdAt),
          ...spec,
        })
        .returning({ id: agents.id });
      savedId = created?.id;
    }
    if (!savedId) continue;
    savedIds.set(file.slug, savedId);
    await db.delete(agentLinks).where(eq(agentLinks.fromAgentId, savedId));
    if (file.links.length) {
      await db.insert(agentLinks).values(file.links.map((toSlug) => ({ fromAgentId: savedId, toSlug })));
    }
  }

  const authorIds = demoProfiles.map((author) => author.id);
  const now = Date.now();
  for (const demo of demoBuilds) {
    const agentId = savedIds.get(demo.source.slug);
    if (!agentId) continue;
    const [existingCopy] = await db.select({ id: copyEvents.id }).from(copyEvents).where(eq(copyEvents.agentId, agentId)).limit(1);
    if (!existingCopy && copiesFor(demo.stars, demo.forks) > 0) {
      await db.insert(copyEvents).values([
        ...Array.from({ length: 6 }, (_, index) => ({
          agentId,
          createdAt: new Date(now - (index + 1) * 20 * 60 * 60 * 1000),
          ipHash: null,
        })),
        ...Array.from({ length: 8 }, (_, index) => ({
          agentId,
          createdAt: new Date(now - (8 + index) * 24 * 60 * 60 * 1000),
          ipHash: null,
        })),
      ]);
    }

    const [existingLike] = await db.select({ userId: likes.userId }).from(likes).where(eq(likes.agentId, agentId)).limit(1);
    if (!existingLike) {
      const likers = authorIds.filter((id) => id !== demo.author.id).slice(0, 3);
      if (likers.length) {
        await db.insert(likes).values(
          likers.map((userId, index) => ({
            userId,
            agentId,
            createdAt: new Date(now - (index < 2 ? 2 : 12) * 24 * 60 * 60 * 1000),
          })),
        );
      }
    }
  }

  console.log(`Seed terminé : ${demoProfiles.length} auteurs, ${demoBuilds.length} builds.`);
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
