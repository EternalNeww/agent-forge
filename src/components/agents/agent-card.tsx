import Link from "next/link";
import { GitFork, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Agent } from "@/lib/data/types";
import { accentFill, accentVar } from "@/lib/accent";
import { formatCount, initials } from "@/lib/format";

export function AgentCard({ agent }: { agent: Agent }) {
  const extraModels = Math.max(agent.models.length - 2, 0);

  return (
    <Link
      href={`/agents/${agent.slug}`}
      className="block h-full rounded-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue/80"
    >
      <Card className="h-full rounded-panel transition-colors duration-fast ease-standard hover:border-[var(--border-primary)]">
        <CardContent className="flex h-full flex-col gap-4">
          <div className="flex items-start gap-3">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-hint font-medium text-white"
              style={{ backgroundColor: accentFill(agent.slug) }}
              aria-hidden="true"
            >
              {initials(agent.author.username)}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-title-sm">{agent.name}</h3>
                {agent.stars >= 140 ? (
                  <span className="rounded-pill bg-[color-mix(in_srgb,var(--accent-raspberry)_82%,black)] px-2 py-0.5 text-hint font-medium text-white">
                    Populaire
                  </span>
                ) : null}
              </div>
              <p className="mt-1 line-clamp-3 text-body text-[var(--ink-secondary)]">
                {agent.shortDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {agent.models.slice(0, 2).map((model) => (
              <Badge
                key={model}
                variant="secondary"
                className="bg-[color-mix(in_srgb,var(--accent-violet)_14%,transparent)] text-[color-mix(in_srgb,var(--accent-violet)_76%,black)] dark:text-accent-violet"
              >
                {model}
              </Badge>
            ))}
            {extraModels > 0 ? <Badge variant="outline">+{extraModels}</Badge> : null}
          </div>

          <div className="mt-auto flex items-end justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {agent.tags.slice(0, 3).map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="border-transparent bg-[color-mix(in_srgb,var(--chip)_14%,transparent)] text-[color-mix(in_srgb,var(--chip)_76%,black)] dark:text-[var(--chip)]"
                  style={{ ["--chip" as string]: `var(${accentVar(tag)})` }}
                >
                  {tag}
                </Badge>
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
