import Link from "next/link";
import type { Agent } from "@/lib/data/types";
import { formatCount, initials } from "@/lib/format";

export function AgentCard({ agent }: { agent: Agent; interactive?: boolean }) {
  return (
    <Link
      href={`/agents/${agent.slug}`}
      className="flex h-full min-h-[220px] flex-col gap-6 rounded-panel border border-border bg-pane p-6 transition-colors duration-fast hover:border-ink"
    >
      <div className="space-y-3">
        <h3 className="text-[22px] leading-7 font-semibold tracking-[-0.03em]">{agent.name}</h3>
        <p className="line-clamp-2 text-chrome text-[var(--ink-secondary)]">{agent.shortDescription}</p>
      </div>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <span className="flex items-center gap-2 text-hint text-[var(--ink-secondary)]">
          {agent.author.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={agent.author.avatarUrl} alt="" className="size-7 rounded-full object-cover" />
          ) : (
            <span className="flex size-7 items-center justify-center rounded-full border border-[var(--border-primary)] font-mono text-[10px] text-ink">
              {initials(agent.author.username)}
            </span>
          )}
          {agent.author.username}
        </span>
        <span className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-hint text-ink">
          {agent.copies + agent.forks + agent.likes === 0 ? (
            <span className="text-[var(--ink-tertiary)]">Nouveau</span>
          ) : (
            <>
              <span>
                {formatCount(agent.copies)} <span className="text-[var(--ink-tertiary)]">copies</span>
              </span>
              <span>
                {formatCount(agent.forks)} <span className="text-[var(--ink-tertiary)]">forks</span>
              </span>
              <span>
                {formatCount(agent.likes)} <span className="text-[var(--ink-tertiary)]">aime</span>
              </span>
            </>
          )}
        </span>
      </div>
    </Link>
  );
}
