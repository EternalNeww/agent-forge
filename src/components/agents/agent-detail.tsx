import Link from "next/link";
import { CopyFileButton } from "@/components/agents/copy-file-button";
import { CopyInstallButton } from "@/components/agents/copy-install-button";
import { CopySnippet } from "@/components/agents/copy-snippet";
import { ForkLink } from "@/components/agents/fork-link";
import { LikeButton } from "@/components/agents/like-button";
import { Markdown } from "@/components/agents/markdown";
import { RawFile } from "@/components/agents/raw-file";
import { ReportButton } from "@/components/agents/report-button";
import { BuildFlow } from "@/components/flow/build-flow";
import { Button } from "@/components/ui/button";
import type { Agent } from "@/lib/data/types";
import { describeRoutine } from "@/lib/build-spec";
import { flowFromBuild, scheduleLabel } from "@/lib/flow";
import { formatCount } from "@/lib/format";
import { installMessage } from "@/lib/share-doc";

function whatItDoes(agent: Agent) {
  const notes = agent.build.notes?.trim();
  if (notes && notes !== agent.shortDescription) return notes;
  const sentences = agent.build.workflow.map((step) => step.detail).filter(Boolean).slice(0, 3);
  return sentences.join(" ") || agent.shortDescription;
}

export function AgentDetail({ agent }: { agent: Agent }) {
  const build = agent.build;
  const tools = build.agents.flatMap((item) => [...item.mcpServers, ...item.integrations]);
  const envNames = [...new Set([...build.setup.env, ...tools.flatMap((tool) => tool.env)])];
  const message = installMessage(agent.slug);

  return (
    <article className="mx-auto max-w-[1100px] space-y-10">
      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink">{agent.name}</h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            {build.partial ? "Fiche partielle — prompt complet à venir" : build.score === 100 ? "Fiche complète" : `${build.score}/100`}
          </p>
        </div>
        <p className="max-w-2xl text-base text-[var(--ink-secondary)]">{agent.shortDescription}</p>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-tertiary)] pt-4">
          <p className="text-sm text-[var(--ink-secondary)]">
            <Link href={`/u/${agent.author.username}`} className="text-ink underline underline-offset-4">
              {agent.author.username}
            </Link>
            {agent.parentSlug ? (
              <>
                {" · fork de "}
                <Link href={`/agents/${agent.parentSlug}`} className="text-ink underline underline-offset-4">
                  {agent.parentName ?? agent.parentSlug}
                </Link>
              </>
            ) : null}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-ink">
            {agent.copies + agent.forks + agent.likes === 0 ? (
              <span className="text-[var(--ink-secondary)]">Nouveau</span>
            ) : (
              <>
                <span>{formatCount(agent.copies)} copies</span>
                <span>{formatCount(agent.forks)} forks</span>
                <span>{formatCount(agent.likes)} aime</span>
              </>
            )}
            <LikeButton slug={agent.slug} likes={agent.likes} />
          </div>
        </div>
      </header>

      <section className="rounded-panel border border-border bg-pane p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">Récupérer cet agent</h2>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <CopyInstallButton text={message} label="Copier le lien" copiedLabel="Lien copié" className="h-11 px-5" />
          <CopyFileButton slug={agent.slug} label="Copier le fichier" variant="outline" className="h-11" />
          <Button asChild variant="outline" className="h-11">
            <a href={`/api/agents/${agent.slug}/file`}>Télécharger</a>
          </Button>
          <ForkLink slug={agent.slug} />
        </div>
        <ol className="mt-5 space-y-2 text-sm text-[var(--ink-secondary)]">
          <li>1. Copie le lien.</li>
          <li>2. Colle ce message à ton agent (Grok Bot, Cursor, Claude Code, ChatGPT…).</li>
          <li>3. Ajoute les clés listées ci-dessous.</li>
        </ol>
        <p className="mt-4 text-sm text-ink">{message}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-ink">Ce que ça fait</h2>
        <p className="max-w-2xl text-sm text-[var(--ink-secondary)]">{whatItDoes(agent)}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">Comment ça marche</h2>
        <BuildFlow steps={flowFromBuild(build)} schedule={scheduleLabel(build.schedule, build.routines)} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">Skills</h2>
        {build.skills.length === 0 ? (
          <p className="text-sm text-[var(--ink-secondary)]">Aucun skill dans ce fichier.</p>
        ) : (
          build.skills.map((skill) => (
            <details key={skill.name} className="rounded-panel border border-border px-4 py-3">
              <summary className="cursor-pointer text-sm text-ink">
                <span className="font-semibold">{skill.name}</span>
                <span className="mt-1 block text-[var(--ink-secondary)]">{skill.description}</span>
              </summary>
              <div className="mt-4 space-y-3">
                <pre className="overflow-x-auto whitespace-pre-wrap text-sm text-[var(--ink-secondary)]">{skill.content}</pre>
                {skill.helperFiles.map((file) => (
                  <div key={file.path}>
                    <p className="font-mono text-sm text-ink">{file.path}</p>
                    <pre className="mt-1 overflow-x-auto whitespace-pre-wrap text-sm text-[var(--ink-secondary)]">{file.content}</pre>
                  </div>
                ))}
                <CopySnippet text={skill.content} quiet />
              </div>
            </details>
          ))
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">Routines</h2>
        {build.routines.length === 0 ? (
          <p className="text-sm text-[var(--ink-secondary)]">Aucune routine dans ce fichier.</p>
        ) : (
          build.routines.map((routine) => {
            const described = describeRoutine(routine);
            return (
              <details key={routine.name} className="rounded-panel border border-border px-4 py-3">
                <summary className="cursor-pointer text-sm text-ink">
                  <span className="font-semibold">{routine.name}</span>
                  <span className="mt-1 block text-[var(--ink-secondary)]">
                    {described.when}
                    {routine.deliversTo ? ` · vers ${routine.deliversTo}` : ""}
                    {routine.timing ? ` · ${routine.timing}` : ""}
                  </span>
                </summary>
                <div className="mt-4 space-y-3">
                  <p className="text-sm text-[var(--ink-secondary)]">Déclencheur · {described.kind}</p>
                  <pre className="overflow-x-auto whitespace-pre-wrap text-sm text-[var(--ink-secondary)]">{routine.prompt}</pre>
                  <CopySnippet text={routine.prompt} quiet />
                </div>
              </details>
            );
          })
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">Ce qu&apos;il te faut</h2>
        <ul className="space-y-2 text-sm text-ink">
          {build.setup.accounts.map((account) => (
            <li key={account}>Compte · {account}</li>
          ))}
          {tools.map((tool) => (
            <li key={`${tool.name}-${tool.purpose}`}>
              {tool.name}
              {tool.setup || tool.url ? (
                <>
                  {" · "}
                  <a href={tool.setup || tool.url || "#"} className="underline underline-offset-4">
                    lien
                  </a>
                </>
              ) : null}
            </li>
          ))}
          {envNames.map((name) => (
            <li key={name}>
              Variable · <code>{name}</code>
            </li>
          ))}
          {build.links.map((slug) => (
            <li key={slug}>
              Build lié ·{" "}
              <Link href={`/agents/${slug}`} className="underline underline-offset-4">
                {slug}
              </Link>
            </li>
          ))}
          {build.setup.accounts.length + tools.length + envNames.length + build.links.length === 0 ? (
            <li className="text-[var(--ink-secondary)]">Rien à brancher.</li>
          ) : null}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">Détails</h2>
        <details className="rounded-panel border border-border px-4 py-3">
          <summary className="cursor-pointer text-sm font-semibold text-ink">Agents et prompts</summary>
          <div className="mt-4 space-y-6">
            {build.agents.map((item) => (
              <div key={item.id}>
                <p className="text-sm font-semibold text-ink">
                  {item.name} · {item.role} · {item.platform}
                </p>
                <div className="mt-2 text-sm text-[var(--ink-secondary)]">
                  <Markdown content={item.instructions} />
                </div>
              </div>
            ))}
          </div>
        </details>
        <details className="rounded-panel border border-border px-4 py-3">
          <summary className="cursor-pointer text-sm font-semibold text-ink">Installation</summary>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-[var(--ink-secondary)]">
            {build.setup.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {build.setup.test ? <p className="mt-3 text-sm text-[var(--ink-secondary)]">Pour vérifier : {build.setup.test}</p> : null}
        </details>
        <details className="rounded-panel border border-border px-4 py-3">
          <summary className="cursor-pointer text-sm font-semibold text-ink">Exemple</summary>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <pre className="overflow-x-auto rounded-md border border-border bg-canvas p-3 text-sm text-ink">{build.exampleRun.input}</pre>
            <pre className="overflow-x-auto rounded-md border border-border bg-canvas p-3 text-sm text-ink">{build.exampleRun.output}</pre>
          </div>
        </details>
        <details className="rounded-panel border border-border px-4 py-3">
          <summary className="cursor-pointer text-sm font-semibold text-ink">Fichier</summary>
          <div className="mt-4">
            <RawFile content={agent.content} hash={agent.contentHash} />
          </div>
        </details>
      </section>

      <ReportButton slug={agent.slug} />
    </article>
  );
}
