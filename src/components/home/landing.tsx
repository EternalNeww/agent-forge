import Link from "next/link";
import { AgentCard } from "@/components/agents/agent-card";
import { Reveal } from "@/components/home/reveal";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import type { Agent, ProfileRank } from "@/lib/data/types";
import { formatCount } from "@/lib/format";
import { publishMessage } from "@/lib/share-doc";

const steps = [
  {
    n: "01",
    title: "Trouve",
    text: "Parcours des agents déjà en service. Chaque fiche dit ce qu'il fait, avec quels outils, et quand il se déclenche.",
  },
  {
    n: "02",
    title: "Copie",
    text: "Chaque fiche a un seul lien. Tu copies le message et tu le colles à ton agent.",
  },
  {
    n: "03",
    title: "Ton agent l'installe",
    text: "Il ouvre le lien, pose les prompts, les skills et les routines, puis te demande les clés.",
  },
];

export function Landing({
  featured,
  preview,
  agents,
  copies,
  creators,
  ranks,
}: {
  featured: Agent[];
  preview: Agent | null;
  agents: number;
  copies: number;
  creators: number;
  ranks: ProfileRank[];
}) {
  const excerpt = preview?.content.split("\n").slice(0, 16).join("\n") ?? "";

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[720px] opacity-80"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% -10%, color-mix(in srgb, var(--ink) 14%, transparent), transparent 70%)",
        }}
      />

      <section className="relative mx-auto grid w-full max-w-[1280px] items-end gap-16 px-5 pt-20 pb-24 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] lg:px-12 lg:pt-28 lg:pb-32">
        <div>
          <h1 className="max-w-[12ch] text-[clamp(52px,7.4vw,96px)] leading-[0.92] font-semibold tracking-[-0.055em] text-ink">
            Copie les agents IA qui marchent déjà.
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-8 text-[var(--ink-secondary)]">
            {site.name} est un catalogue public. On y dépose un agent en entier — prompts, MCP, déclencheurs — et n&apos;importe qui le copie en un clic.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild className="h-12 px-6 text-base">
              <Link href="/agents">Explorer les agents</Link>
            </Button>
            <Button asChild variant="outline" className="h-12 px-6 text-base">
              <Link href="/publish">Publier le mien</Link>
            </Button>
          </div>
          <form action="/agents" className="mt-8 max-w-xl">
            <label className="flex items-center rounded-full border border-[var(--border-primary)] bg-pane px-5 py-3.5">
              <span className="sr-only">Chercher un agent</span>
              <input
                name="q"
                placeholder="Cherche un agent…"
                className="w-full bg-transparent text-base text-ink outline-none placeholder:text-[var(--ink-secondary)]"
              />
            </label>
          </form>
        </div>

        {preview ? (
          <Link
            href={`/agents/${preview.slug}`}
            className="group block min-w-0 rounded-2xl border border-[var(--border-primary)] bg-pane p-6 transition duration-300 hover:border-ink"
          >
            <p className="font-mono text-xs tracking-[0.14em] text-[var(--ink-secondary)] uppercase">AGENT.md</p>
            <p className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-ink">{preview.name}</p>
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--ink-secondary)]">{preview.shortDescription}</p>
            <pre className="mt-6 max-h-64 overflow-hidden font-mono text-[12px] leading-5 text-[var(--ink-secondary)]">{excerpt}</pre>
            <p className="mt-4 text-sm text-ink">Ouvrir la fiche</p>
          </Link>
        ) : null}
      </section>

      <section className="border-y border-[var(--border-tertiary)]">
        <dl className="mx-auto grid w-full max-w-[1280px] gap-10 px-5 py-14 sm:grid-cols-3 sm:px-8 lg:px-12">
          {[
            { label: "Agents publiés", value: agents },
            { label: "Copies", value: copies },
            { label: "Créateurs", value: creators },
          ].map((item) => (
            <div key={item.label}>
              <dd className="text-[clamp(40px,5vw,64px)] leading-none font-semibold tracking-[-0.05em] text-ink">
                {formatCount(item.value)}
              </dd>
              <dt className="mt-3 text-sm text-[var(--ink-secondary)]">{item.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-5 py-28 sm:px-8 lg:px-12">
        <Reveal>
          <h2 className="max-w-[14ch] text-[clamp(40px,5vw,72px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">
            Comment ça marche
          </h2>
        </Reveal>
        <div className="mt-16 grid gap-12 lg:grid-cols-3 lg:gap-8">
          {steps.map((step) => (
            <Reveal key={step.n}>
              <div className="border-t border-[var(--border-tertiary)] pt-6">
                <p className="font-mono text-sm text-[var(--ink-secondary)]">{step.n}</p>
                <h3 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-ink">{step.title}</h3>
                <p className="mt-4 max-w-sm text-sm leading-6 text-[var(--ink-secondary)]">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-[var(--border-tertiary)]">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-28 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">
              Les plus copiés
            </h2>
            <Link href="/agents" className="text-sm text-ink underline underline-offset-4">
              Tout le catalogue
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--border-tertiary)]">
        <div className="mx-auto grid w-full max-w-[1280px] gap-12 px-5 py-28 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-12">
          <div>
            <h2 className="text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">
              Classement
            </h2>
            <Link href="/classement" className="mt-6 inline-block text-sm text-ink underline underline-offset-4">
              Voir le classement
            </Link>
          </div>
          <ol className="divide-y divide-[var(--border-tertiary)] border-t border-[var(--border-tertiary)]">
            {ranks.map((rank, index) => (
              <li key={rank.username} className="flex items-baseline justify-between gap-6 py-5">
                <Link href={`/u/${rank.username}`} className="text-2xl font-semibold tracking-[-0.03em] text-ink">
                  <span className="mr-4 font-mono text-sm text-[var(--ink-secondary)]">0{index + 1}</span>
                  {rank.username}
                </Link>
                <span className="shrink-0 text-sm text-[var(--ink-secondary)]">
                  {rank.score > 0 ? `${formatCount(rank.score)} pts` : "Nouveau"}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-[var(--border-tertiary)]">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-28 sm:px-8 lg:px-12">
          <h2 className="max-w-[16ch] text-[clamp(40px,6vw,80px)] leading-[0.95] font-semibold tracking-[-0.05em] text-ink">
            Publie ton agent.
          </h2>
          <p className="mt-8 max-w-xl text-lg leading-8 text-[var(--ink-secondary)]">
            Un message, un lien. Ton agent lit la consigne, écrit le fichier, et tu le colles ici.
          </p>
          <p className="mt-4 max-w-xl text-sm text-ink">{publishMessage()}</p>
          <Button asChild className="mt-10 h-12 px-6 text-base">
            <Link href="/publish">Publier le mien</Link>
          </Button>
        </div>
      </section>

      <section className="border-t border-[var(--border-tertiary)]">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col items-start gap-8 px-5 py-28 sm:px-8 lg:px-12">
          <h2 className="max-w-[14ch] text-[clamp(48px,7vw,92px)] leading-[0.92] font-semibold tracking-[-0.055em] text-ink">
            Le prochain est le tien.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="h-12 px-6 text-base">
              <Link href="/agents">Explorer les agents</Link>
            </Button>
            <Button asChild variant="outline" className="h-12 px-6 text-base">
              <Link href="/publish">Publier le mien</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
