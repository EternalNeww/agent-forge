import type { Metadata } from "next";
import { AgentCard, agentCardData } from "@/components/agents/agent-card";
import { AgentFilterSidebar, AgentSearch } from "@/components/agents/agent-filters";
import { FocusSearch } from "@/components/search-hotkey";
import { site } from "@/config/site";
import { listAgents, listTags } from "@/lib/data";
import type { AgentSort } from "@/lib/data/types";
import { frCount } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Catalogue",
  description: `Recherchez et filtrez les builds d'agents partagés sur ${site.name}.`,
  path: "/agents",
});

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
  const countLabel = frCount(agents.length, "agent", "agents");

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
      <FocusSearch />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">
            Tous les agents
          </h1>
        </div>
        <p className="font-mono text-hint text-[var(--ink-tertiary)]">{countLabel}</p>
      </div>

      <div className="mt-8 grid min-w-0 items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
        <AgentFilterSidebar search={search} tag={tag} sort={sort} tags={tags} />
        <div className="min-w-0">
          <AgentSearch search={search} tag={tag} sort={sort} />
          <p className="mt-4 text-chrome text-[var(--ink-secondary)]">
            {search || tag ? "Résultats" : sort === "recent" ? "Agents récents" : "Agents populaires"}
          </p>
          {agents.length === 0 ? (
            <div className="mt-4 rounded-panel border border-dashed border-[var(--border-primary)] bg-pane px-6 py-16">
              <p className="text-title-sm">Aucun agent ne correspond à votre recherche.</p>
              <p className="mt-1 text-body text-[var(--ink-secondary)]">
                Essayez un autre mot, ou retirez le filtre de tag.
              </p>
            </div>
          ) : (
            <div
              key={`${search}|${tag}|${sort}`}
              className="catalogue-in mt-4 grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]"
            >
              {agents.map((agent) => (
                <AgentCard key={agent.id} agent={agentCardData(agent)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
