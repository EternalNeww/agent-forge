import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgentDetail } from "@/components/agents/agent-detail";
import { CopyFileButton } from "@/components/agents/copy-file-button";
import { ForkLink } from "@/components/agents/fork-link";
import { LikeButton } from "@/components/agents/like-button";
import { RawFile } from "@/components/agents/raw-file";
import { ReportButton } from "@/components/agents/report-button";
import { Button } from "@/components/ui/button";
import { getAgentBySlug, recordView } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const agent = await getAgentBySlug(slug);
  if (!agent) return { title: "Agent introuvable" };
  return { title: agent.name, description: agent.shortDescription };
}

export default async function AgentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await recordView(slug);
  const agent = await getAgentBySlug(slug);
  if (!agent) notFound();

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
      <Link href="/agents" className="text-chrome text-[var(--ink-secondary)] transition-colors duration-fast hover:text-ink">
        ← Retour aux agents
      </Link>
      <div className="mt-6 max-w-3xl">
        <AgentDetail
          agent={agent}
          actions={
            <>
              <CopyFileButton slug={agent.slug} label="Copier le fichier" />
              <Button asChild variant="outline">
                <a href={`/api/agents/${agent.slug}/file`}>Télécharger AGENT.md</a>
              </Button>
              <ForkLink slug={agent.slug} />
              <LikeButton slug={agent.slug} likes={agent.likes} />
            </>
          }
        />
        <div className="mt-6 flex flex-wrap items-center gap-3 text-hint">
          {agent.verified ? <span>Vérifié automatiquement</span> : null}
          {agent.author.githubId ? <span>Auteur GitHub</span> : null}
          <span className="font-mono text-[var(--ink-tertiary)]">sha256 {agent.contentHash.slice(0, 12)}</span>
        </div>
        <div className="mt-4">
          <RawFile content={agent.content} hash={agent.contentHash} />
        </div>
        <div className="mt-4">
          <ReportButton slug={agent.slug} />
        </div>
      </div>
    </main>
  );
}
