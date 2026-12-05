import Link from "next/link";
import { AgentCard } from "@/components/agents/agent-card";
import { DotField } from "@/components/home/dot-field";
import { CountUp } from "@/components/home/count-up";
import { NodeLine, OrbRow } from "@/components/motif";
import { ShareBuildButton } from "@/components/share-build-button";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import type { Agent } from "@/lib/data/types";

const steps = [
  {
    n: "01",
    title: "Découvrir",
    text: "Chaque fiche dit ce que l'agent fait, les modèles qu'il appelle, et les outils — MCP, API ou custom — auxquels il est branché.",
  },
  {
    n: "02",
    title: "Copier ou forker",
    text: "La config part dans le presse-papiers. Un fork préremplit la publication et garde la référence du build d'origine.",
  },
  {
    n: "03",
    title: "Publier",
    text: "Décrivez le build à la main, ou déposez un JSON / YAML. La fiche rejoint le catalogue. Rien n'est exécuté ici.",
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
  const snippet = {
    name: example.name,
    slug: example.slug,
    short_description: example.shortDescription,
    use_case: example.useCase,
    models: example.models,
    tools: example.tools.slice(0, 3),
    tags: example.tags,
    version: example.version,
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
      <section className="relative grid items-end gap-8 pt-8 pb-12 lg:grid-cols-12 lg:pt-14 lg:pb-20">
        <span aria-hidden="true" className="pointer-events-none absolute top-6 left-[46%] hidden size-16 rounded-full border border-[var(--border-primary)] lg:block" />
        <span aria-hidden="true" className="pointer-events-none absolute top-16 left-[52%] hidden h-2 w-14 rounded-pill bg-[color-mix(in_srgb,var(--ink)_12%,transparent)] lg:block" />
        <span aria-hidden="true" className="pointer-events-none absolute top-8 right-[8%] hidden size-2 rounded-full bg-accent-ember lg:block" />

        <div className="relative lg:col-span-7 lg:pr-8">
          <OrbRow />
          <NodeLine className="mt-4 h-6 w-40" />
          <p className="mt-4 font-mono text-hint tracking-[0.12em] text-[var(--ink-tertiary)] uppercase">
            {site.name}
          </p>
          <h1 className="mt-4 max-w-[12ch] text-[clamp(46px,6.4vw,88px)] leading-[0.92] font-semibold tracking-[-0.045em]">
            Une forge pour les builds d&apos;agents.
          </h1>
          <p className="mt-6 max-w-xl text-body text-[var(--ink-secondary)]">
            Un catalogue pour découvrir, publier et forker des configurations d&apos;agents :
            le rôle, les modèles, et les connexions. Les agents ne tournent pas sur cette
            plateforme — on partage la fiche.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ShareBuildButton label="Copier la config" />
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

        <div className="relative min-h-[380px] overflow-hidden rounded-panel border border-border bg-pane lg:col-span-5 lg:min-h-[460px]">
          <DotField className="absolute inset-0 h-full w-full" />
          <div className="pointer-events-none absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4">
            <p className="font-mono text-hint text-[var(--ink-secondary)]">
              Champ de points
              <br />
              le curseur en déplace un
            </p>
            <span className="size-3 rounded-[4px] border border-[var(--border-primary)]" />
          </div>
        </div>
      </section>

      <section className="grid gap-10 border-t border-[var(--border-tertiary)] py-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-hint tracking-[0.12em] text-[var(--ink-tertiary)] uppercase">Marche à suivre</p>
          <h2 className="mt-3 max-w-[10ch] text-[clamp(32px,4vw,52px)] leading-[0.95] font-semibold tracking-[-0.04em]">
            Trois gestes, pas une place de marché.
          </h2>
        </div>
        <ol className="lg:col-span-7 lg:col-start-6">
          {steps.map((step, index) => (
            <li key={step.n} className="grid grid-cols-[auto_1fr] gap-5 border-t border-dotted border-[var(--border-primary)] py-6">
              <span className="pt-1 font-mono text-hint text-[var(--ink-tertiary)]">
                {step.n}
                {index === 1 ? <span className="mt-3 block size-1.5 rounded-full bg-accent-blue" /> : null}
              </span>
              <div>
                <h3 className="text-title-md">{step.title}</h3>
                <p className="mt-2 max-w-xl text-body text-[var(--ink-secondary)]">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid min-w-0 items-start gap-8 border-t border-[var(--border-tertiary)] py-14 lg:grid-cols-12">
        <div className="lg:col-span-4 lg:pt-6">
          <p className="font-mono text-hint tracking-[0.12em] text-[var(--ink-tertiary)] uppercase">Dans une config</p>
          <h2 className="mt-3 text-[clamp(32px,4vw,48px)] leading-[0.95] font-semibold tracking-[-0.04em]">
            La fiche tient dans un fichier.
          </h2>
          <p className="mt-4 text-body text-[var(--ink-secondary)]">
            Nom, slug, cas d&apos;usage, modèles, outils et tags. Voici la config réelle de{" "}
            <Link href={`/agents/${example.slug}`} className="underline decoration-[var(--border-primary)] underline-offset-4 hover:decoration-ink">
              {example.name}
            </Link>
            , pas un exemple inventé.
          </p>
        </div>
        <pre className="min-w-0 max-w-full overflow-x-auto rounded-panel border border-border bg-pane p-5 font-mono text-[13px] leading-6 text-ink lg:col-span-8 lg:col-start-5">
          <code>{JSON.stringify(snippet, null, 2)}</code>
        </pre>
      </section>

      <section className="border-t border-[var(--border-tertiary)] py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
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
            <Link href="/publish">
              <span className="size-1.5 rounded-full bg-accent-ember" />
              Publier
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
