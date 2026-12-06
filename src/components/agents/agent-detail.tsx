import Link from "next/link";
import { CopyFileButton } from "@/components/agents/copy-file-button";
import { CopyInstallButton } from "@/components/agents/copy-install-button";
import { Expandable } from "@/components/agents/expandable";
import { ForkLink } from "@/components/agents/fork-link";
import { LikeButton } from "@/components/agents/like-button";
import { RawFile } from "@/components/agents/raw-file";
import { ReportButton } from "@/components/agents/report-button";
import { BuildFlow } from "@/components/flow/build-flow";
import { Button } from "@/components/ui/button";
import type { Agent } from "@/lib/data/types";
import { describeRoutine } from "@/lib/build-spec";
import { ficheStory, publicInstructions, scheduleLabel } from "@/lib/flow";
import { formatCount } from "@/lib/format";
import { installMessage } from "@/lib/share-doc";

function SectionTitle({ children }: { children: string }) {
  return <h2 className="text-sm font-medium text-[var(--ink-secondary)]">{children}</h2>;
}

function readableName(name: string) {
  const cleaned = name.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return name;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function AgentDetail({ agent }: { agent: Agent }) {
  const build = agent.build;
  const tools = build.agents.flatMap((item) => [...item.mcpServers, ...item.integrations]);
  const envNames = [...new Set([...build.setup.env, ...tools.flatMap((tool) => tool.env)])];
  const needs = build.setup.accounts.length > 0 ? build.setup.accounts : [...new Set(tools.map((tool) => tool.name))];
  const story = ficheStory(build);
  const message = installMessage(agent.slug);
  const prompts = build.agents
    .map((item) => ({ ...item, text: publicInstructions(item.instructions) }))
    .filter((item) => item.text);

  return (
    <article className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-12">
      <header className="min-w-0 lg:col-start-1">
        <div className="flex flex-wrap items-center gap-3">
          {build.partial ? (
            <p className="rounded-full border border-border px-2.5 py-1 text-xs text-[var(--ink-secondary)]">
              Fiche partielle — prompt complet à venir
            </p>
          ) : (
            <p className="text-xs text-[var(--ink-secondary)]">{build.score === 100 ? "Fiche complète" : `${build.score}/100`}</p>
          )}
        </div>
        <h1 className="mt-4 text-[clamp(36px,4vw,52px)] leading-[1.02] font-semibold tracking-[-0.04em] text-ink">{agent.name}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--ink-secondary)]">
          <Link href={`/u/${agent.author.username}`} className="text-ink underline underline-offset-4">
            {agent.author.username}
          </Link>
          {agent.parentSlug ? (
            <span>
              fork de{" "}
              <Link href={`/agents/${agent.parentSlug}`} className="text-ink underline underline-offset-4">
                {agent.parentName ?? agent.parentSlug}
              </Link>
            </span>
          ) : null}
          {agent.copies + agent.forks + agent.likes === 0 ? (
            <span>Nouveau</span>
          ) : (
            <span>
              {formatCount(agent.copies)} copies · {formatCount(agent.forks)} forks · {formatCount(agent.likes)} aime
            </span>
          )}
          <LikeButton slug={agent.slug} likes={agent.likes} />
        </div>
      </header>

      <aside className="mt-8 rounded-panel border border-border bg-pane p-5 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
        <h2 className="text-base font-semibold text-ink">Récupérer cet agent</h2>
        <CopyInstallButton text={message} label="Copier le lien" copiedLabel="Lien copié" className="mt-4 h-11 w-full" />
        <div className="mt-2 grid gap-2">
          <CopyFileButton slug={agent.slug} label="Copier le fichier" variant="outline" className="h-11 w-full" />
          <Button asChild variant="outline" className="h-11 w-full">
            <a href={`/api/agents/${agent.slug}/file`}>Télécharger</a>
          </Button>
          <ForkLink slug={agent.slug} className="h-11 w-full" />
        </div>
        <p className="mt-4 text-xs leading-5 text-[var(--ink-secondary)]">
          Installe cet agent
          <span className="mt-1 block font-mono text-[11px] leading-5 break-all">{message.replace(/^Installe cet agent\s*:\s*/, "")}</span>
        </p>
        <h3 className="mt-8 text-sm font-medium text-[var(--ink-secondary)]">Ce qu&apos;il te faut</h3>
        <ul className="mt-3 space-y-2 text-sm text-ink">
          {needs.map((item) => (
            <li key={item} className="flex gap-2">
              <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                —
              </span>
              <span>{item}</span>
            </li>
          ))}
          {envNames.map((name) => (
            <li key={name} className="flex gap-2">
              <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                —
              </span>
              <span>
                Variable <code>{name}</code>
              </span>
            </li>
          ))}
          {build.links.map((slug) => (
            <li key={slug}>
              <Link href={`/agents/${slug}`} className="underline underline-offset-4">
                {slug}
              </Link>
            </li>
          ))}
          {needs.length + envNames.length + build.links.length === 0 ? (
            <li className="text-[var(--ink-secondary)]">Rien à brancher.</li>
          ) : null}
        </ul>
      </aside>

      <div className="mt-12 min-w-0 space-y-14 lg:col-start-1">
        <section className="max-w-[70ch]">
          <SectionTitle>Ce que ça fait</SectionTitle>
          <p className="mt-3 text-base leading-7 text-ink">{build.summary}</p>
        </section>

        {story.kind === "flow" ? (
          <section>
            <SectionTitle>Comment ça marche</SectionTitle>
            <div className="mt-4">
              <BuildFlow steps={story.steps} schedule={scheduleLabel(build.schedule, build.routines)} />
            </div>
          </section>
        ) : null}

        {story.kind === "capabilities" ? (
          <section>
            <SectionTitle>Ce qu&apos;il fait concrètement</SectionTitle>
            <ol className="mt-4 space-y-2">
              {story.items.map((item, index) => (
                <li key={item} className="flex items-baseline gap-4 border-t border-[var(--border-tertiary)] py-3">
                  <span className="w-8 shrink-0 font-mono text-xs text-[var(--ink-tertiary)]">{String(index + 1).padStart(2, "0")}</span>
                  <span className="text-base text-ink">{item}</span>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <section>
          <SectionTitle>Skills</SectionTitle>
          {build.skills.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--ink-secondary)]">Aucun skill dans ce fichier.</p>
          ) : (
            <ul className="mt-4 grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
              {build.skills.map((skill) => (
                <li key={skill.name} className="min-w-0 rounded-panel border border-border bg-pane p-4">
                  <p className="text-base font-semibold text-ink">{readableName(skill.name)}</p>
                  <div className="mt-2">
                    <Expandable text={skill.description} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <SectionTitle>Routines</SectionTitle>
          {build.routines.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--ink-secondary)]">Aucune routine dans ce fichier.</p>
          ) : (
            <div className="mt-4 divide-y divide-[var(--border-tertiary)] border-y border-[var(--border-tertiary)]">
              {build.routines.map((routine) => {
                const described = describeRoutine(routine);
                return (
                  <details key={routine.name} className="py-4">
                    <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                      <span className="flex items-baseline justify-between gap-4">
                        <span className="min-w-0 text-base font-medium text-ink">{routine.name}</span>
                        <span className="shrink-0 text-xs text-[var(--ink-tertiary)]">{described.kind}</span>
                      </span>
                      <span className="mt-1 block truncate text-sm text-[var(--ink-secondary)]">{described.when}</span>
                    </summary>
                    <div className="mt-3">
                      <Expandable text={routine.prompt} lines={3} />
                    </div>
                  </details>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <SectionTitle>Connecteurs</SectionTitle>
          {tools.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--ink-secondary)]">Aucun connecteur déclaré.</p>
          ) : (
            <ul className="mt-4 grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
              {tools.map((tool) => (
                <li key={`${tool.name}-${tool.purpose}`} className="min-w-0 rounded-panel border border-border px-4 py-3">
                  <p className="text-sm font-semibold text-ink">{tool.name}</p>
                  {tool.purpose ? (
                    <div className="mt-1">
                      <Expandable text={tool.purpose} lines={2} />
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3">
          <SectionTitle>Détails</SectionTitle>
          {prompts.length > 0 ? (
            <details className="rounded-panel border border-border px-4 py-3">
              <summary className="cursor-pointer text-sm font-semibold text-ink">Agents et prompts</summary>
              <div className="mt-4 space-y-6">
                {prompts.map((item) => (
                  <div key={item.id}>
                    <p className="text-sm font-semibold text-ink">
                      {item.name} · {item.role} · {item.platform}
                    </p>
                    <div className="mt-2">
                      <Expandable text={item.text ?? ""} lines={4} />
                    </div>
                  </div>
                ))}
              </div>
            </details>
          ) : null}
          <details className="rounded-panel border border-border px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-ink">Installation</summary>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-[var(--ink-secondary)]">
              {build.setup.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {build.setup.test ? <p className="mt-3 text-sm leading-6 text-[var(--ink-secondary)]">Pour vérifier : {build.setup.test}</p> : null}
          </details>
          <details className="rounded-panel border border-border px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-ink">Exemple</summary>
            <div className="mt-4 grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-md border border-border bg-canvas p-3 text-sm leading-6 text-ink">{build.exampleRun.input}</pre>
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-md border border-border bg-canvas p-3 text-sm leading-6 text-ink">{build.exampleRun.output}</pre>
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
      </div>
    </article>
  );
}
