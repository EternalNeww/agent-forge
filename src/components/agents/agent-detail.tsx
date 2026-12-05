import type { ReactNode } from "react";
import Link from "next/link";
import { Eye, GitFork, Star } from "lucide-react";
import { Markdown } from "@/components/agents/markdown";
import { Badge } from "@/components/ui/badge";
import type { Agent } from "@/lib/data/types";
import { formatCount, formatDate, initials, toolTypeLabel } from "@/lib/format";

function toolClass(type: Agent["tools"][number]["type"]) {
  if (type === "mcp") return "bg-sky-500/15 text-sky-800 dark:text-sky-200";
  if (type === "api") return "bg-amber-500/15 text-amber-900 dark:text-amber-100";
  return "bg-violet-500/15 text-violet-900 dark:text-violet-100";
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
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-semibold tracking-tight">{agent.name}</h1>
              <Badge variant="outline">v{agent.version}</Badge>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-xs font-medium text-primary">
                {initials(agent.author.username)}
              </span>
              <span>par {agent.author.username}</span>
              <span aria-hidden="true">·</span>
              <span>Mis à jour le {formatDate(agent.updatedAt)}</span>
            </div>
          </div>
          <dl className="flex gap-4 text-sm">
            <div>
              <dt className="flex items-center gap-1 text-muted-foreground">
                <Star className="size-3.5" /> Étoiles
              </dt>
              <dd className="font-medium">{formatCount(agent.stars)}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-muted-foreground">
                <GitFork className="size-3.5" /> Forks
              </dt>
              <dd className="font-medium">{formatCount(agent.forks)}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-muted-foreground">
                <Eye className="size-3.5" /> Vues
              </dt>
              <dd className="font-medium">{formatCount(agent.views)}</dd>
            </div>
          </dl>
        </div>
        <p className="max-w-2xl text-base text-foreground/90">{agent.shortDescription}</p>
        {agent.parentSlug ? (
          <p className="text-sm text-muted-foreground">
            Fork de{" "}
            <Link href={`/agents/${agent.parentSlug}`} className="text-[#1d9bf0] underline-offset-2 hover:underline">
              {agent.parentName ?? agent.parentSlug}
            </Link>
          </p>
        ) : null}
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </header>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Cas d&apos;usage</h2>
        <p className="text-sm text-muted-foreground">{agent.useCase}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Description</h2>
        <Markdown content={agent.longDescription} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Modèles</h2>
        <div className="flex flex-wrap gap-2">
          {agent.models.map((model) => (
            <Badge key={model} variant="outline">
              {model}
            </Badge>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Outils & connexions</h2>
        <ul className="space-y-2">
          {agent.tools.map((tool) => (
            <li key={`${tool.type}-${tool.name}`} className="rounded-2xl border border-border bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{tool.name}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${toolClass(tool.type)}`}>
                  {toolTypeLabel(tool.type)}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{tool.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Tags</h2>
        <div className="flex flex-wrap gap-2">
          {agent.tags.map((tag) => (
            <Link key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>
              <Badge variant="secondary">{tag}</Badge>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
