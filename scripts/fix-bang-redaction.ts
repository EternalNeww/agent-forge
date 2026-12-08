import { eq } from "drizzle-orm";
import { repairStoredAgentText } from "../src/lib/account-privacy";
import { flattenModels, flattenTools, reviewAgentFile, sha256 } from "../src/lib/agent-file";
import { getDb } from "../src/lib/db/client";
import { loadEnvFiles } from "../src/lib/db/load-env";
import { agentLinks, agents } from "../src/lib/db/schema";

loadEnvFiles();

async function main() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL manquant. Renseignez .env.production.local ou exportez la variable.");
    process.exit(1);
  }

  const rows = await db.select({ id: agents.id, slug: agents.slug, content: agents.content }).from(agents);
  let changed = 0;
  for (const row of rows) {
    const next = repairStoredAgentText(row.content);
    if (next === row.content) continue;

    const review = await reviewAgentFile(next);
    const file = review.file;
    const content = next.trim();
    await db
      .update(agents)
      .set({
        content,
        contentHash: review.hash ?? (await sha256(content)),
        ...(file
          ? {
              name: file.name,
              description: file.summary,
              tags: file.tags,
              tools: flattenTools(file),
              models: flattenModels(file),
              license: file.license,
              verified: !file.partial && file.score === 100,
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
            }
          : {}),
      })
      .where(eq(agents.id, row.id));

    if (file) {
      await db.delete(agentLinks).where(eq(agentLinks.fromAgentId, row.id));
      if (file.links.length) {
        await db
          .insert(agentLinks)
          .values(file.links.map((toSlug) => ({ fromAgentId: row.id, toSlug })))
          .onConflictDoNothing();
      }
    }

    changed += 1;
    const issues = review.errors.map((issue) => issue.message).join(" | ");
    console.log(`réparé ${row.slug}${issues ? ` — avertissements de parse : ${issues}` : ""}`);
  }

  console.log(changed === 0 ? "Aucun contenu à réparer." : `${changed} fiche(s) réparée(s). Relancer la commande ne change plus rien.`);
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
