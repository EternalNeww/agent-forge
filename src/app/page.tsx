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
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <section className="mb-8 max-w-3xl">
        <p className="font-mono text-hint tracking-[0.1em] text-[var(--ink-secondary)] uppercase">
          Catalogue
        </p>
        <h1 className="mt-3 max-w-[16ch] text-[clamp(32px,5vw,56px)] leading-[1.05] font-medium tracking-[-0.02em] text-ink">
          Catalogue d&apos;
          <span className="underline decoration-accent-raspberry decoration-2 underline-offset-[6px]">
            agents
          </span>
        </h1>
        <p className="mt-4 max-w-xl text-body text-[var(--ink-secondary)]">
          Une fiche claire : ce que l&apos;agent fait, les modèles qu&apos;il utilise, et les outils
          auxquels il est connecté.
        </p>
      </section>

      <AgentFilters search={search} tag={tag} sort={sort} tags={tags} />

      <div className="mt-8 mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-section text-ink">
          {search || tag ? "Résultats" : sort === "recent" ? "Agents récents" : "Agents populaires"}
        </h2>
        <p className="font-mono text-hint text-[var(--ink-tertiary)]">{countLabel}</p>
      </div>

      {agents.length === 0 ? (
        <div className="rounded-panel border border-dashed border-[var(--border-primary)] px-6 py-16 text-center">
          <p className="text-title-sm">Aucun agent ne correspond à votre recherche.</p>
          <p className="mt-1 text-body text-[var(--ink-secondary)]">
            Essayez un autre mot, ou retirez le filtre de tag.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}
    </main>
  );
}
