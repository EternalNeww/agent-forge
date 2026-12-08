import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { agentCardData } from "@/components/agents/agent-card";
import { Landing } from "@/components/home/landing";
import { listAgents, leaderboard } from "@/lib/data";
import type { ProfileRank } from "@/lib/data/types";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: absoluteUrl("/") },
};

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; sort?: string }>;
}) {
  const params = await searchParams;
  if (params.q || params.tag || params.sort) {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.tag) query.set("tag", params.tag);
    if (params.sort) query.set("sort", params.sort);
    redirect(`/agents?${query.toString()}`);
  }

  const agents = await listAgents({ sort: "popular" });
  const board = await leaderboard("profiles", "all");
  const ranks = board.filter((row): row is ProfileRank => "username" in row).slice(0, 12);
  const creators = new Set(agents.map((agent) => agent.author.username)).size;
  const featured = agents.slice(0, 6).map(agentCardData);

  return (
    <main>
      <Landing
        featured={featured}
        preview={featured[0] ?? null}
        agents={agents.length}
        copies={agents.reduce((sum, agent) => sum + agent.copies, 0)}
        creators={creators}
        ranks={ranks}
      />
    </main>
  );
}
