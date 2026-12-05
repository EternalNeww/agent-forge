import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { agentTemplate } from "@/lib/agent-file";

export const metadata: Metadata = {
  title: "Format AGENT.md",
  description: `Le fichier unique pour publier un agent sur ${site.name}.`,
};

export default function FormatPage() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-10 lg:px-12">
      <div className="lg:col-span-5">
        <p className="font-mono text-hint tracking-[0.1em] text-[var(--ink-tertiary)] uppercase">Format</p>
        <h1 className="mt-3 text-[clamp(36px,4vw,56px)] leading-[0.95] font-semibold tracking-[-0.04em]">
          AGENT.md
        </h1>
        <div className="mt-6 space-y-4 text-body text-[var(--ink-secondary)]">
          <p>
            Un seul fichier. Le YAML dit qui est l&apos;agent. Le Markdown qui suit contient toutes les instructions.
            On le colle dans Cursor, Claude Code, Grok Bot ou ChatGPT.
          </p>
          <p>Champs du frontmatter : name, description, tags, tools (name, type mcp|api|custom, description), models, version, license. Le slug est optionnel.</p>
          <p>Pas de secret, pas de jeton. {site.name} refuse les clés et demande confirmation si le texte ressemble à une commande douteuse.</p>
          <p>
            <Link href="/AGENT.template.md" className="text-ink underline decoration-[var(--border-primary)] underline-offset-4">
              Télécharger le modèle
            </Link>
          </p>
        </div>
      </div>
      <pre className="mt-8 min-w-0 overflow-x-auto rounded-panel border border-border bg-pane p-5 font-mono text-[13px] leading-6 lg:col-span-7 lg:mt-0">
        {agentTemplate}
      </pre>
    </main>
  );
}
