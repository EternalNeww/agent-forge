import { createHash } from "crypto";
import { eq, inArray, or, sql } from "drizzle-orm";
import { redactAccountIds } from "@/lib/account-privacy";
import { flattenModels, flattenTools, reviewAgentFile } from "@/lib/build-spec";
import { getDb } from "@/lib/db/client";
import { loadEnvFiles } from "@/lib/db/load-env";
import { agentLinks, agents, users } from "@/lib/db/schema";
import { demoBuilds, demoProfiles } from "@/lib/data/demo-builds";
import { loadMarketplace } from "@/lib/data/marketplace";

loadEnvFiles();

const demoSlugs = demoBuilds.map((demo) => demo.source.slug);
const demoIds = demoProfiles.map((profile) => profile.id);
const demoGithub = demoProfiles.flatMap((profile) => (profile.githubId ? [profile.githubId] : []));

async function main() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL manquant.");
    process.exit(1);
  }

  const catalog = loadMarketplace();
  await db.delete(agents).where(inArray(agents.slug, demoSlugs));

  const demoUsers = await db
    .select({ id: users.id })
    .from(users)
    .where(or(inArray(users.id, demoIds), inArray(users.githubId, demoGithub)));
  for (const user of demoUsers) {
    const [still] = await db.select({ id: agents.id }).from(agents).where(eq(agents.authorId, user.id)).limit(1);
    if (!still) await db.delete(users).where(eq(users.id, user.id));
  }

  const authorIds = new Map<string, string>();
  for (const author of catalog.authors) {
    const githubId = author.githubId ?? `marketplace:${author.username}`;
    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.githubId, githubId)).limit(1);
    if (existing) {
      await db
        .update(users)
        .set({ username: author.username, name: author.name, avatarUrl: author.avatarUrl })
        .where(eq(users.id, existing.id));
      authorIds.set(author.id, existing.id);
      continue;
    }
    const [idTaken] = await db.select({ id: users.id }).from(users).where(eq(users.id, author.id)).limit(1);
    const [created] = await db
      .insert(users)
      .values({
        ...(idTaken ? {} : { id: author.id }),
        githubId,
        username: author.username,
        name: author.name,
        avatarUrl: author.avatarUrl,
      })
      .returning({ id: users.id });
    if (created) authorIds.set(author.id, created.id);
  }

  let upserted = 0;
  for (const item of catalog.items) {
    const content = redactAccountIds(item.content);
    const review = await reviewAgentFile(content);
    if (!review.file || review.errors.length || review.blocked.length) {
      throw new Error(
        `${item.entry.slug}: ${[...review.errors.map((issue) => issue.message), ...review.blocked].join(" | ")}`,
      );
    }
    const file = review.file;
    const authorId = authorIds.get(item.author.id);
    if (!authorId) throw new Error(`Auteur non enregistré pour ${file.slug}`);
    const spec = {
      name: file.name,
      description: file.summary,
      content,
      contentHash: review.hash ?? createHash("sha256").update(content).digest("hex"),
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
      verified: !file.partial && file.score === 100,
      suspicious: review.warnings.length > 0,
      authorId,
      updatedAt: new Date(item.updatedAt),
    };

    const [existing] = await db
      .select({ id: agents.id, githubId: users.githubId })
      .from(agents)
      .innerJoin(users, eq(agents.authorId, users.id))
      .where(eq(agents.slug, file.slug))
      .limit(1);
    let savedId = existing?.id;
    if (existing && existing.githubId && !existing.githubId.startsWith("marketplace:") && !demoGithub.includes(existing.githubId)) {
      console.log(`conserve ${file.slug} (publié par un compte réel)`);
      continue;
    }
    if (savedId) {
      await db.update(agents).set(spec).where(eq(agents.id, savedId));
    } else {
      const [taken] = await db.select({ id: agents.id }).from(agents).where(eq(agents.id, item.entry.id)).limit(1);
      const [created] = await db
        .insert(agents)
        .values({
          ...(taken ? {} : { id: item.entry.id }),
          slug: file.slug,
          parentId: null,
          copiesCount: 0,
          forksCount: 0,
          likesCount: 0,
          views: 0,
          createdAt: new Date(item.updatedAt),
          ...spec,
        })
        .returning({ id: agents.id });
      savedId = created?.id;
    }
    if (!savedId) continue;
    upserted += 1;
    await db.delete(agentLinks).where(eq(agentLinks.fromAgentId, savedId));
    if (file.links.length) {
      await db.insert(agentLinks).values(file.links.map((toSlug) => ({ fromAgentId: savedId, toSlug })));
    }
  }

  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(agents);
  console.log(`seed: ${upserted} fiches marketplace, ${count} agents en base.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
