import type { ReactNode } from "react";
import Link from "next/link";
import { Eye, GitFork, Star } from "lucide-react";
import { Markdown } from "@/components/agents/markdown";
import { Badge } from "@/components/ui/badge";
import type { Agent } from "@/lib/data/types";
import { accentFill, accentVar } from "@/lib/accent";
import { formatCount, formatDate, initials, toolTypeLabel } from "@/lib/format";

function toolChip(type: Agent["tools"][number]["type"]) {
  if (type === "mcp") return "--accent-blue";
  if (type === "api") return "--accent-ember";
  return "--accent-violet";
}

export function AgentDetail({
  agent,
  actions,
}: {
  agent: Agent;
  actions?: ReactNode;
}) {
  return (
    <article className="space-y-8">
      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-display tracking-[-0.02em]">{agent.name}</h1>
              <Badge variant="outline" className="font-mono">
                v{agent.version}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-chrome text-[var(--ink-secondary)]">
              <span
                className="flex size-9 items-center justify-center rounded-full text-hint font-medium text-white"
                style={{ backgroundColor: accentFill(agent.author.username) }}
              >
                {initials(agent.author.username)}
              </span>
              <span>par {agent.author.username}</span>
              <span aria-hidden="true">·</span>
              <span>Mis à jour le {formatDate(agent.updatedAt)}</span>
            </div>
          </div>
          <dl className="flex gap-4 font-mono text-hint text-[var(--ink-tertiary)]">
            <div>
              <dt className="flex items-center gap-1">
                <Star className="size-3.5" strokeWidth={1.5} /> Étoiles
              </dt>
              <dd className="mt-1 text-chrome text-ink">{formatCount(agent.stars)}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1">
                <GitFork className="size-3.5" strokeWidth={1.5} /> Forks
              </dt>
              <dd className="mt-1 text-chrome text-ink">{formatCount(agent.forks)}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1">
                <Eye className="size-3.5" strokeWidth={1.5} /> Vues
              </dt>
              <dd className="mt-1 text-chrome text-ink">{formatCount(agent.views)}</dd>
            </div>
          </dl>
        </div>
        <p className="max-w-2xl text-body text-[var(--ink-secondary)]">{agent.shortDescription}</p>
        {agent.parentSlug ? (
          <p className="text-chrome text-[var(--ink-secondary)]">
            Fork de{" "}
            <Link href={`/agents/${agent.parentSlug}`} className="text-accent-blue underline-offset-2 hover:underline">
              {agent.parentName ?? agent.parentSlug}
            </Link>
          </p>
        ) : null}
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </header>

      <section className="space-y-2">
        <h2 className="text-section">Cas d&apos;usage</h2>
        <p className="text-body text-[var(--ink-secondary)]">{agent.useCase}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-section">Description</h2>
        <Markdown content={agent.longDescription} />
      </section>

      <section className="space-y-3">
        <h2 className="text-section">Modèles</h2>
        <div className="flex flex-wrap gap-2">
          {agent.models.map((model) => (
            <Badge
              key={model}
              variant="secondary"
              className="bg-[color-mix(in_srgb,var(--accent-violet)_14%,transparent)] text-[color-mix(in_srgb,var(--accent-violet)_76%,black)] dark:text-accent-violet"
            >
              {model}
            </Badge>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-section">Outils & connexions</h2>
        <ul className="space-y-2">
          {agent.tools.map((tool) => (
            <li key={`${tool.type}-${tool.name}`} className="rounded-panel border border-border bg-pane p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-chrome font-medium">{tool.name}</span>
                <span
                  className="accent-chip rounded-pill px-2 py-0.5 text-hint font-medium"
                  style={{ ["--chip" as string]: `var(${toolChip(tool.type)})` }}
                >
                  {toolTypeLabel(tool.type)}
                </span>
              </div>
              <p className="mt-1.5 text-chrome text-[var(--ink-secondary)]">{tool.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-section">Tags</h2>
        <div className="flex flex-wrap gap-2">
          {agent.tags.map((tag) => (
            <Link key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>
              <Badge
                variant="outline"
                className="border-transparent bg-[color-mix(in_srgb,var(--chip)_14%,transparent)] text-[color-mix(in_srgb,var(--chip)_76%,black)] dark:text-[var(--chip)]"
                style={{ ["--chip" as string]: `var(${accentVar(tag)})` }}
              >
                {tag}
              </Badge>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
