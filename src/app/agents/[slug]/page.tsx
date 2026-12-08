import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgentDetail } from "@/components/agents/agent-detail";
import { getAgentBySlug, recordView } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const agent = await getAgentBySlug(slug);
  if (!agent) return { title: "Agent introuvable" };
  return pageMetadata({
    title: agent.name,
    description: agent.shortDescription,
    path: `/agents/${slug}`,
  });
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
      <Link href="/agents" className="text-sm text-[var(--ink-secondary)] underline-offset-4 hover:text-ink hover:underline">
        Retour aux agents
      </Link>
      <div className="mt-6">
        <AgentDetail agent={agent} />
      </div>
    </main>
  );
}
