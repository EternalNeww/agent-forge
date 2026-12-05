import type { Metadata } from "next";
import { AgentCard } from "@/components/agents/agent-card";
import { NodeLine } from "@/components/motif";
import { Bot } from "@/components/bot";
import { AgentFilterSidebar, AgentSearch } from "@/components/agents/agent-filters";
import { FocusSearch } from "@/components/search-hotkey";
import { listAgents, listTags } from "@/lib/data";
import type { AgentSort } from "@/lib/data/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue",
  description: "Recherchez et filtrez les builds d'agents partagés sur Agent-Forge.",
};

function readSort(value: string | undefined): AgentSort {
  return value === "recent" ? "recent" : "popular";
}

export default async function AgentsPage({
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
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
      <FocusSearch />
      <NodeLine className="h-6 w-40" />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-hint tracking-[0.1em] text-[var(--ink-tertiary)] uppercase">Catalogue</p>
          <h1 className="mt-2 text-[clamp(36px,4vw,56px)] leading-[0.95] font-semibold tracking-[-0.04em]">
            Tous les builds
          </h1>
        </div>
        <p className="font-mono text-hint text-[var(--ink-tertiary)]">{countLabel}</p>
      </div>

      <div className="mt-8 grid min-w-0 items-start gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
        <AgentFilterSidebar search={search} tag={tag} sort={sort} tags={tags} />
        <div className="min-w-0">
          <AgentSearch search={search} tag={tag} sort={sort} />
          <p className="mt-4 text-chrome text-[var(--ink-secondary)]">
            {search || tag ? "Résultats" : sort === "recent" ? "Agents récents" : "Agents populaires"}
          </p>
          {agents.length === 0 ? (
            <div className="mt-4 rounded-panel border border-dashed border-[var(--border-primary)] bg-pane px-6 py-16">
              <Bot shape="cloud" rotate={8} className="mb-4 size-16" />
              <p className="text-title-sm">Aucun agent ne correspond à votre recherche.</p>
              <p className="mt-1 text-body text-[var(--ink-secondary)]">
                Essayez un autre mot, ou retirez le filtre de tag.
              </p>
            </div>
          ) : (
            <div
              key={`${search}|${tag}|${sort}`}
              className="catalogue-in mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {agents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
