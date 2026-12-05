import Link from "next/link";
import { AgentCard } from "@/components/agents/agent-card";
import { BuildFlow } from "@/components/flow/build-flow";
import { Button } from "@/components/ui/button";
import type { Agent } from "@/lib/data/types";
import { flowFromBuild, scheduleLabel } from "@/lib/flow";

const strip = ["Trouve un agent", "Copie-le", "Ton agent l'installe"];

export function Landing({ featured, example }: { featured: Agent[]; example: Agent }) {
  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 py-12 sm:px-8 lg:px-12">
      <section className="max-w-xl">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Copie un agent qui marche déjà.</h1>
        <p className="mt-4 text-base text-[var(--ink-secondary)]">
          Chaque fiche est un fichier. Tu le colles dans Cursor, Claude Code, Grok Bot ou ChatGPT, et ton agent s&apos;installe.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild className="h-11 px-5">
            <Link href="/agents">Explorer les agents</Link>
          </Button>
          <Button asChild variant="outline" className="h-11 px-5">
            <Link href="/publish">Publier le mien</Link>
          </Button>
        </div>
      </section>

      <ol className="mt-10 flex flex-col gap-3 border-t border-[var(--border-tertiary)] pt-6 sm:flex-row sm:items-center">
        {strip.map((label, index) => (
          <li key={label} className="flex items-center gap-3 text-sm text-ink">
            {index > 0 ? <span className="hidden text-[var(--ink-secondary)] sm:inline">→</span> : null}
            <span>
              {index + 1}. {label}
            </span>
          </li>
        ))}
      </ol>

      <section className="mt-12">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-base font-semibold text-ink">Exemple</h2>
          <Link href={`/agents/${example.slug}`} className="text-sm text-ink underline underline-offset-4">
            {example.name}
          </Link>
        </div>
        <BuildFlow steps={flowFromBuild(example.build)} schedule={scheduleLabel(example.build.schedule)} />
      </section>

      <section className="mt-14">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-base font-semibold text-ink">Quelques agents</h2>
          <Link href="/agents" className="text-sm text-ink underline underline-offset-4">
            Tout le catalogue
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {featured.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      </section>
    </div>
  );
}
