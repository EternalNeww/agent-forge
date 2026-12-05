import Link from "next/link";
import { GitFork, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Agent } from "@/lib/data/types";
import { accentVar } from "@/lib/accent";
import { formatCount, initials } from "@/lib/format";

export function AgentCard({ agent }: { agent: Agent }) {
  const extraModels = Math.max(agent.models.length - 2, 0);

  return (
    <Link
      href={`/agents/${agent.slug}`}
      className="block h-full rounded-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
    >
      <Card className="agent-tile h-full rounded-panel bg-pane">
        <CardContent className="flex h-full flex-col gap-3">
          <div className="flex items-start gap-3">
            <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-primary)] font-mono text-hint text-ink">
              {initials(agent.author.username)}
              <span
                className="reveal-dot absolute -top-0.5 -right-0.5 size-1.5 rounded-full"
                style={{ backgroundColor: `var(${accentVar(agent.slug)})` }}
              />
            </span>
            <div className="min-w-0">
              <h3 className="text-title-sm">{agent.name}</h3>
              <p className="mt-1 line-clamp-2 text-chrome text-[var(--ink-secondary)]">
                {agent.shortDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {agent.models.slice(0, 2).map((model) => (
              <span
                key={model}
                className="inline-flex h-7 items-center rounded-pill border border-[var(--border-secondary)] px-2.5 font-mono text-hint text-[var(--ink-secondary)]"
              >
                {model}
              </span>
            ))}
            {extraModels > 0 ? (
              <span className="inline-flex h-7 items-center rounded-pill border border-[var(--border-secondary)] px-2 font-mono text-hint text-[var(--ink-tertiary)]">
                +{extraModels}
              </span>
            ) : null}
          </div>

          <div className="mt-auto flex items-end justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {agent.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex h-7 items-center gap-1.5 rounded-pill border border-[var(--border-secondary)] bg-pane px-2.5 text-hint text-[var(--ink-secondary)]"
                >
                  <span className="size-1 rounded-full bg-[color-mix(in_srgb,var(--ink)_35%,transparent)]" />
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-3 font-mono text-hint text-[var(--ink-tertiary)]">
              <span className="inline-flex items-center gap-1">
                <Star className="size-3.5" strokeWidth={1.5} />
                {formatCount(agent.stars)}
              </span>
              <span className="inline-flex items-center gap-1">
                <GitFork className="size-3.5" strokeWidth={1.5} />
                {formatCount(agent.forks)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
