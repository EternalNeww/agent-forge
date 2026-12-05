import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgentDetail } from "@/components/agents/agent-detail";
import { CopyConfigButton } from "@/components/agents/copy-config-button";
import { ForkLink } from "@/components/agents/fork-link";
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
              <CopyConfigButton agent={agent} />
              <ForkLink slug={agent.slug} />
              {agent.configUrl ? (
                <Button asChild variant="outline">
                  <a href={agent.configUrl} target="_blank" rel="noreferrer">
                    Voir le dépôt
                  </a>
                </Button>
              ) : null}
            </>
          }
        />
      </div>
    </main>
  );
}
