import type { Metadata } from "next";
import Link from "next/link";
import { ShareBuildButton } from "@/components/share-build-button";
import { agentTemplate } from "@/lib/agent-file";
import { BUILD_FORMAT, FORMAT_VERSIONS, LEGACY_FORMAT_VERSIONS } from "@/lib/build-spec";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Format AGENT.md",
  description: `Le format courant est ${BUILD_FORMAT}. Les fichiers ${LEGACY_FORMAT_VERSIONS.join(" et ")} restent lisibles.`,
  path: "/format",
});

export default function FormatPage() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-10 lg:px-12">
      <div className="lg:col-span-5">
        <p className="font-mono text-hint tracking-[0.1em] text-[var(--ink-tertiary)] uppercase">format {BUILD_FORMAT}</p>
        <h1 className="mt-3 text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">AGENT.md</h1>
        <div className="mt-6 space-y-4 text-body text-[var(--ink-secondary)]">
          <p>
            Un build, un fichier. Le YAML décrit les agents, les outils, les connexions, l&apos;horaire et l&apos;installation.
            Le Markdown porte le prompt de chaque agent, sous un titre <span className="font-mono text-ink">## id</span>.
          </p>
          <p>
            Deux listes sont optionnelles. <span className="font-mono text-ink">skills</span> : name, description (quand l&apos;utiliser), content (le SKILL.md entier), helper_files, used_by.
            <span className="font-mono text-ink"> routines</span> : name, trigger (schedule, event, webhook ou manual). Un horaire a un cron, ou une cadence en texte (« Every Friday ») sans cron. Puis timezone, prompt entier, delivers_to, agent, timing.
            Un fichier sans aucune des deux reste valide. Le format courant est{" "}
            <span className="font-mono text-ink">{BUILD_FORMAT}</span>. Les fichiers{" "}
            <span className="font-mono text-ink">{FORMAT_VERSIONS.filter((version) => version !== BUILD_FORMAT).join(", ")}</span>{" "}
            restent lisibles.
          </p>
          <p>Les secrets sont refusés. On écrit le nom de la variable, jamais sa valeur.</p>
          <p>
            Un agent peut envoyer le fichier en <span className="font-mono text-ink">POST /api/drafts</span> et te donner le lien{" "}
            <span className="font-mono text-ink">/publish/d/…</span> à ouvrir avant publication.
          </p>
          <p>
            <Link href="/format/schema.json" className="text-ink underline decoration-[var(--border-primary)] underline-offset-4">
              Schéma JSON
            </Link>
            {" · "}
            <Link href="/AGENT.template.md" className="text-ink underline decoration-[var(--border-primary)] underline-offset-4">
              Modèle
            </Link>
          </p>
          <ShareBuildButton label="Copier le prompt d'export" />
        </div>
      </div>
      <pre className="mt-8 min-w-0 overflow-x-auto rounded-panel border border-border bg-pane p-5 font-mono text-[13px] leading-6 lg:col-span-7 lg:mt-0">
        {agentTemplate}
      </pre>
    </main>
  );
}
