import Link from "next/link";
import { AgentCard } from "@/components/agents/agent-card";
import { CountUp } from "@/components/home/count-up";
import { HeroGraph } from "@/components/home/hero-graph";
import { DiagramPanel, NodeLine } from "@/components/motif";
import { ShareBuildButton } from "@/components/share-build-button";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import type { Agent } from "@/lib/data/types";

const steps = [
  {
    n: "01",
    title: "Découvrir",
    text: "Chaque fiche décrit le système entier : agents, prompts, outils, connexions, horaire et un exemple.",
  },
  {
    n: "02",
    title: "Copier ou forker",
    text: "Le prompt d'export fait écrire le fichier par l'agent lui-même. Un fork garde le lien vers l'origine.",
  },
  {
    n: "03",
    title: "Publier",
    text: "Collez l'AGENT.md. S'il manque une section obligatoire, la publication est refusée. Rien n'est exécuté ici.",
  },
];

export function Landing({
  featured,
  example,
  count,
  stars,
}: {
  featured: Agent[];
  example: Agent;
  count: number;
  stars: number;
}) {
  const snippet = example.content.split("\n").slice(0, 28).join("\n");

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
      <section className="relative grid items-end gap-8 pt-8 pb-12 lg:grid-cols-12 lg:pt-14 lg:pb-20">
        <div className="relative lg:col-span-7 lg:pr-8">
          <NodeLine className="h-6 w-40" />
          <p className="mt-4 font-mono text-hint tracking-[0.12em] text-[var(--ink-tertiary)] uppercase">
            {site.name}
          </p>
          <h1 className="mt-4 max-w-[12ch] text-[clamp(46px,6.4vw,88px)] leading-[0.92] font-semibold tracking-[-0.045em]">
            Une forge pour les builds d&apos;agents.
          </h1>
          <p className="mt-6 max-w-xl text-body text-[var(--ink-secondary)]">
            On publie le build tel qu&apos;il tourne : prompts, outils, qui parle à qui, et comment l&apos;installer.
            Les agents ne s&apos;exécutent pas ici.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ShareBuildButton label="Copier le prompt d'export" />
            <Button asChild variant="outline" size="lg" className="h-11 px-4">
              <Link href="/agents">Explorer les agents</Link>
            </Button>
          </div>
          <dl className="mt-10 flex gap-8 border-t border-[var(--border-tertiary)] pt-4">
            <div>
              <dt className="font-mono text-hint tracking-[0.08em] text-[var(--ink-tertiary)] uppercase">Agents</dt>
              <dd className="mt-1 text-title-md">
                <CountUp value={count} />
              </dd>
            </div>
            <div>
              <dt className="font-mono text-hint tracking-[0.08em] text-[var(--ink-tertiary)] uppercase">Copies</dt>
              <dd className="mt-1 text-title-md">
                <CountUp value={stars} />
              </dd>
            </div>
          </dl>
        </div>

        <DiagramPanel className="min-h-[420px] lg:col-span-5 lg:min-h-[480px]">
          <HeroGraph />
        </DiagramPanel>
      </section>

      <section className="grid gap-10 border-t border-[var(--border-tertiary)] py-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <NodeLine className="mb-3 h-5 w-28" />
          <p className="font-mono text-hint tracking-[0.12em] text-[var(--ink-tertiary)] uppercase">Marche à suivre</p>
          <h2 className="mt-3 max-w-[10ch] text-[clamp(32px,4vw,52px)] leading-[0.95] font-semibold tracking-[-0.04em]">
            Trois gestes, pas une place de marché.
          </h2>
        </div>
        <ol className="relative grid gap-8 md:grid-cols-3 lg:col-span-8 lg:col-start-5">
          <span aria-hidden="true" className="absolute top-[5px] right-6 left-6 hidden h-px bg-[var(--border-primary)] md:block" />
          {steps.map((step, index) => (
            <li key={step.n}>
              <span className="relative z-10 mb-4 flex items-center gap-3 font-mono text-hint text-[var(--ink-tertiary)]">
                <span
                  className={`size-3 rounded-full border border-[var(--ink-tertiary)] ${index === steps.length - 1 ? "bg-ink" : "bg-canvas"}`}
                />
                {step.n}
              </span>
              <h3 className="text-title-md">{step.title}</h3>
              <p className="mt-2 text-body text-[var(--ink-secondary)]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid min-w-0 items-start gap-8 border-t border-[var(--border-tertiary)] py-14 lg:grid-cols-12">
        <div className="lg:col-span-4 lg:pt-6">
          <NodeLine className="mb-3 h-5 w-28" />
          <p className="font-mono text-hint tracking-[0.12em] text-[var(--ink-tertiary)] uppercase">Dans une config</p>
          <h2 className="mt-3 text-[clamp(32px,4vw,48px)] leading-[0.95] font-semibold tracking-[-0.04em]">
            La fiche tient dans un fichier.
          </h2>
          <p className="mt-4 text-body text-[var(--ink-secondary)]">
            Voici le début du fichier réel de{" "}
            <Link href={`/agents/${example.slug}`} className="underline decoration-[var(--border-primary)] underline-offset-4 hover:decoration-ink">
              {example.name}
            </Link>
            , pas un exemple inventé.
          </p>
        </div>
        <pre className="min-w-0 max-w-full overflow-x-auto rounded-panel border border-border bg-pane p-5 font-mono text-[13px] leading-6 text-ink lg:col-span-8 lg:col-start-5">
          <code>{snippet}</code>
        </pre>
      </section>

      <section className="border-t border-[var(--border-tertiary)] py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <NodeLine className="mb-3 h-5 w-28" />
            <p className="font-mono text-hint tracking-[0.12em] text-[var(--ink-tertiary)] uppercase">Sélection</p>
            <h2 className="mt-3 text-[clamp(32px,4vw,48px)] leading-[0.95] font-semibold tracking-[-0.04em]">
              Les builds les plus repris
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/agents">Tout le catalogue</Link>
          </Button>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      </section>

      <section className="grid items-end gap-8 border-t border-[var(--border-tertiary)] py-16 lg:grid-cols-12">
        <h2 className="max-w-[12ch] text-[clamp(40px,5vw,72px)] leading-[0.92] font-semibold tracking-[-0.045em] lg:col-span-8">
          Le prochain build est le vôtre.
        </h2>
        <div className="lg:col-span-4 lg:justify-self-end">
          <p className="max-w-xs text-body text-[var(--ink-secondary)]">
            Une fiche, une config, une version. Le catalogue fait le reste.
          </p>
          <Button asChild className="mt-4">
            <Link href="/publish">Publier</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
