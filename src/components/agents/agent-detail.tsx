import type { ReactNode } from "react";
import Link from "next/link";
import { BuildGraph } from "@/components/graph/build-graph";
import { Markdown } from "@/components/agents/markdown";
import { Badge } from "@/components/ui/badge";
import { detailGraph } from "@/lib/graph-model";
import type { Agent } from "@/lib/data/types";
import { formatCount, formatDate } from "@/lib/format";

export function AgentDetail({ agent, actions }: { agent: Agent; actions?: ReactNode }) {
  const graph = detailGraph(agent);
  const build = agent.build;
  return (
    <article className="space-y-12">
      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="space-y-3">
            <p className="font-mono text-hint tracking-[0.08em] text-[var(--ink-tertiary)] uppercase">{build.category}</p>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-display tracking-[-0.02em]">{agent.name}</h1>
              <Badge variant="outline" className="font-mono">v{agent.version}</Badge>
              {build.score === 100 ? <Badge>Fiche complète</Badge> : <Badge variant="outline">{build.score}/100</Badge>}
            </div>
            <p className="text-chrome text-[var(--ink-secondary)]">
              <Link href={`/u/${agent.author.username}`} className="underline decoration-[var(--border-primary)] underline-offset-4">
                {agent.author.username}
              </Link>
              <span> · mis à jour le {formatDate(agent.updatedAt)}</span>
            </p>
          </div>
          <dl className="flex gap-6 font-mono text-hint text-[var(--ink-tertiary)]">
            <div><dt>Copies</dt><dd className="mt-1 text-chrome text-ink">{formatCount(agent.copies)}</dd></div>
            <div><dt>Forks</dt><dd className="mt-1 text-chrome text-ink">{formatCount(agent.forks)}</dd></div>
            <div><dt>J&apos;aime</dt><dd className="mt-1 text-chrome text-ink">{formatCount(agent.likes)}</dd></div>
          </dl>
        </div>
        <p className="max-w-2xl text-body text-[var(--ink-secondary)]">{agent.shortDescription}</p>
        {agent.tags.length ? (
          <p className="font-mono text-hint text-[var(--ink-tertiary)]">{agent.tags.join(" · ")}</p>
        ) : null}
        {agent.parentSlug ? (
          <p className="text-chrome text-[var(--ink-secondary)]">
            Fork de <Link href={`/agents/${agent.parentSlug}`} className="underline decoration-[var(--border-primary)] underline-offset-4">{agent.parentName ?? agent.parentSlug}</Link>
          </p>
        ) : null}
        {build.links.length ? (
          <p className="text-chrome text-[var(--ink-secondary)]">
            Lié à{" "}
            {build.links.map((slug, index) => (
              <span key={slug}>
                {index > 0 ? ", " : null}
                <Link href={`/agents/${slug}`} className="underline decoration-[var(--border-primary)] underline-offset-4">{slug}</Link>
              </span>
            ))}
          </p>
        ) : null}
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </header>

      <section className="space-y-3" id="apercu">
        <h2 className="text-section">Aperçu</h2>
        {build.notes ? <p className="text-body text-[var(--ink-secondary)]">{build.notes}</p> : null}
        <p className="text-chrome text-[var(--ink-secondary)]">
          {build.agents.length} agent{build.agents.length > 1 ? "s" : ""} · {build.schedule.manual ? "manuel" : build.schedule.frequency || build.schedule.cron || "événement"}
          {agent.license ? ` · ${agent.license}` : ""}
        </p>
      </section>

      <section className="space-y-3" id="graphe">
        <h2 className="text-section">Graphe</h2>
        <BuildGraph nodes={graph.nodes} edges={graph.edges} />
      </section>

      <section className="space-y-3" id="workflow">
        <h2 className="text-section">Workflow</h2>
        {build.workflow.length ? (
          <ol className="space-y-3">
            {build.workflow.map((step) => (
              <li key={step.order} className="grid grid-cols-[2.5rem_1fr] gap-3">
                <span className="font-mono text-hint text-[var(--ink-tertiary)]">{String(step.order).padStart(2, "0")}</span>
                <span>
                  <span className="block text-ink">{step.title}</span>
                  <span className="text-chrome text-[var(--ink-secondary)]">{step.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-chrome text-[var(--ink-tertiary)]">Pas d&apos;étapes numérotées.</p>
        )}
      </section>

      <section className="space-y-4" id="agents">
        <h2 className="text-section">Agents</h2>
        {build.agents.map((item) => (
          <details key={item.id} className="rounded-panel border border-border bg-pane px-4 py-3" open={build.agents.length === 1}>
            <summary className="cursor-pointer text-title-sm">
              {item.name} <span className="font-mono text-hint text-[var(--ink-tertiary)]">{item.role} · {item.platform}</span>
            </summary>
            <div className="mt-3 space-y-2 text-chrome text-[var(--ink-secondary)]">
              {item.model ? <p>Modèle · {item.model}</p> : null}
              {item.skills.length ? <p>Skills · {item.skills.join(", ")}</p> : null}
              <Markdown content={item.instructions} />
            </div>
          </details>
        ))}
      </section>

      <section className="space-y-3" id="integrations">
        <h2 className="text-section">Intégrations</h2>
        <ul className="space-y-3">
          {build.agents.flatMap((item) => [...item.mcpServers, ...item.integrations].map((tool) => (
            <li key={`${item.id}-${tool.name}`} className="rounded-panel border border-border px-4 py-3">
              <p className="text-ink">{tool.name} <span className="text-[var(--ink-tertiary)]">· {item.name}</span></p>
              <p className="text-chrome text-[var(--ink-secondary)]">{tool.purpose}</p>
              {tool.env.length ? <p className="mt-1 font-mono text-hint">env : {tool.env.join(", ")}</p> : null}
              {tool.setup ? <p className="mt-1 text-hint text-[var(--ink-tertiary)]">{tool.setup}</p> : null}
            </li>
          )))}
          {build.agents.every((item) => item.mcpServers.length + item.integrations.length === 0) ? (
            <li className="text-chrome text-[var(--ink-tertiary)]">Aucune intégration déclarée.</li>
          ) : null}
        </ul>
      </section>

      <section className="space-y-2" id="horaire">
        <h2 className="text-section">Horaire</h2>
        <p className="text-body text-[var(--ink-secondary)]">
          {build.schedule.manual ? "Déclenchement manuel." : build.schedule.frequency || build.schedule.cron || "Sans horaire fixe."}
        </p>
        {build.schedule.events.length ? <p className="font-mono text-hint">{build.schedule.events.join(" · ")}</p> : null}
      </section>

      <section className="space-y-3" id="setup">
        <h2 className="text-section">Installation</h2>
        <ol className="list-decimal space-y-2 pl-5 text-body text-[var(--ink-secondary)]">
          {build.setup.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        {build.setup.env.length ? <p className="font-mono text-hint">Variables : {build.setup.env.join(", ")}</p> : null}
        {build.setup.accounts.length ? <p className="text-chrome">Comptes : {build.setup.accounts.join(", ")}</p> : null}
        {build.setup.cost ? <p className="text-chrome text-[var(--ink-secondary)]">{build.setup.cost}</p> : null}
        {build.setup.test ? <p className="text-chrome"><span className="text-ink">Vérifier. </span>{build.setup.test}</p> : null}
        {build.setup.limits ? <p className="text-chrome text-[var(--ink-secondary)]">{build.setup.limits}</p> : null}
      </section>

      <section className="space-y-3" id="exemple">
        <h2 className="text-section">Exemple</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <pre className="min-w-0 overflow-x-auto rounded-panel border border-border bg-pane p-4 font-mono text-[13px] leading-6">{build.exampleRun.input}</pre>
          <pre className="min-w-0 overflow-x-auto rounded-panel border border-border bg-pane p-4 font-mono text-[13px] leading-6">{build.exampleRun.output}</pre>
        </div>
      </section>
    </article>
  );
}
