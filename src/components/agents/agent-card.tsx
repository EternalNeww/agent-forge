import Link from "next/link";
import { UserAvatar } from "@/components/user-avatar";
import type { Agent } from "@/lib/data/types";
import { engagementLabel } from "@/lib/format";

export type AgentCardData = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  copies: number;
  forks: number;
  likes: number;
  partial: boolean;
  author: { username: string; avatarUrl: string | null };
};

export function agentCardData(agent: Agent): AgentCardData {
  return {
    id: agent.id,
    slug: agent.slug,
    name: agent.name,
    shortDescription: agent.shortDescription,
    copies: agent.copies,
    forks: agent.forks,
    likes: agent.likes,
    partial: agent.build.partial,
    author: { username: agent.author.username, avatarUrl: agent.author.avatarUrl },
  };
}

export function AgentCard({ agent }: { agent: AgentCardData }) {
  return (
    <Link
      href={`/agents/${agent.slug}`}
      className={`flex h-full min-h-[220px] flex-col gap-6 rounded-panel border bg-pane p-6 transition-colors duration-fast hover:border-ink ${
        agent.partial ? "border-dashed border-[var(--border-primary)] opacity-70" : "border-border"
      }`}
    >
      <div className="space-y-3">
        {agent.partial ? <p className="text-xs text-[var(--ink-secondary)]">Fiche partielle</p> : null}
        <h3 className="text-[22px] leading-7 font-semibold tracking-[-0.03em]">{agent.name}</h3>
        <p className="line-clamp-2 text-chrome text-[var(--ink-secondary)]">{agent.shortDescription}</p>
      </div>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <span className="flex items-center gap-2 text-hint text-[var(--ink-secondary)]">
          <UserAvatar url={agent.author.avatarUrl} username={agent.author.username} />
          {agent.author.username}
        </span>
        <span className="font-mono text-hint text-ink">{engagementLabel(agent)}</span>
      </div>
    </Link>
  );
}
