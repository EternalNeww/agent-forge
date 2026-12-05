import Link from "next/link";
import { GitFork } from "lucide-react";
import { CopyFileButton } from "@/components/agents/copy-file-button";
import { LikeButton } from "@/components/agents/like-button";
import { Card, CardContent } from "@/components/ui/card";
import type { Agent } from "@/lib/data/types";
import { accentVar } from "@/lib/accent";
import { formatCount, initials } from "@/lib/format";

export function AgentCard({ agent, interactive = true }: { agent: Agent; interactive?: boolean }) {
  const color = `var(${accentVar(agent.slug)})`;

  return (
    <Card className="agent-tile relative h-full min-h-[292px] rounded-panel bg-pane">
      <Link
        href={`/agents/${agent.slug}`}
        aria-label={agent.name}
        className="absolute inset-0 z-0 rounded-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
      />
      <CardContent className="pointer-events-none relative z-10 flex h-full flex-col gap-4">
        <div className="relative h-16">
          <span className="absolute top-1 left-0 size-12 rounded-full" style={{ background: color }} />
          <span className="absolute top-4 left-11 size-3 rounded-full opacity-70" style={{ background: color }} />
          <span className="absolute top-0 left-16 size-2 rounded-full opacity-40" style={{ background: color }} />
        </div>
        <div>
          <h3 className="text-[22px] leading-6 font-semibold tracking-[-0.03em]">{agent.name}</h3>
          <p className="mt-2 line-clamp-2 text-chrome text-[var(--ink-secondary)]">{agent.shortDescription}</p>
        </div>
        <div className="mt-auto space-y-3">
          <div className="flex items-center gap-2 text-hint text-[var(--ink-secondary)]">
            <span className="flex size-6 items-center justify-center rounded-full border border-[var(--border-primary)] font-mono text-[10px] text-ink">
              {initials(agent.author.username)}
            </span>
            <span>{agent.author.username}</span>
          </div>
          <div className="flex items-end justify-between gap-3">
            <div className="flex gap-3 font-mono text-hint text-ink">
              <span>
                <span className="block text-[18px] leading-none font-medium">{formatCount(agent.copies)}</span>
                <span className="text-[var(--ink-tertiary)]">copies</span>
              </span>
              <span>
                <span className="flex items-center gap-1 text-[18px] leading-none font-medium">
                  <GitFork className="size-3.5" strokeWidth={1.5} />
                  {formatCount(agent.forks)}
                </span>
                <span className="text-[var(--ink-tertiary)]">forks</span>
              </span>
            </div>
            <div className="pointer-events-auto">
              {interactive ? <LikeButton slug={agent.slug} likes={agent.likes} compact /> : <span className="font-mono text-hint">{agent.likes}</span>}
            </div>
          </div>
          {agent.tags.length > 0 ? (
            <div className="flex gap-1.5">
              {agent.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex h-6 items-center gap-1.5 rounded-pill border border-[var(--border-secondary)] px-2 text-hint text-[var(--ink-tertiary)]"
                >
                  <span className="size-1 rounded-full bg-[color-mix(in_srgb,var(--ink)_35%,transparent)]" />
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </CardContent>
      {interactive ? (
        <div className="pointer-events-none absolute top-3 right-3 z-20 opacity-100 sm:opacity-0 sm:transition-opacity sm:duration-fast sm:group-hover/card:pointer-events-auto sm:group-hover/card:opacity-100 sm:focus-within:pointer-events-auto sm:focus-within:opacity-100">
          <span className="pointer-events-auto">
            <CopyFileButton slug={agent.slug} label="Copier" className="h-8 shadow-raised" />
          </span>
        </div>
      ) : null}
    </Card>
  );
}
