import { AgentCard } from "@/components/agents/agent-card";
import { AgentFilters } from "@/components/agents/agent-filters";
import { listAgents, listTags } from "@/lib/data";
import type { AgentSort } from "@/lib/data/types";

export const dynamic = "force-dynamic";

function readSort(value: string | undefined): AgentSort {
  return value === "recent" ? "recent" : "popular";
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const search = params.q?.trim() ?? "";
  const tag = params.tag?.trim() ?? "";
  const sort = readSort(params.sort);
  const [agents, tags] = await Promise.all([
    listAgents({ search, tag, sort }),
    listTags(),
  ]);
  const countLabel = agents.length > 1 ? `${agents.length} agents` : `${agents.length} agent`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Catalogue d&apos;agents</h1>
        <p className="text-muted-foreground">
          Une fiche claire : ce que l&apos;agent fait, les modèles qu&apos;il utilise, et les outils
          auxquels il est connecté.
        </p>
      </div>

      <AgentFilters search={search} tag={tag} sort={sort} tags={tags} />

      <div className="mt-6 mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold">
          {search || tag ? "Résultats" : sort === "recent" ? "Agents récents" : "Agents populaires"}
        </h2>
        <p className="text-sm text-muted-foreground">{countLabel}</p>
      </div>

      {agents.length === 0 ? (
        <div className="rounded-xl border border-dashed px-6 py-16 text-center">
          <p className="font-medium">Aucun agent ne correspond à votre recherche.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Essayez un autre mot, ou retirez le filtre de tag.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}
    </main>
  );
}
