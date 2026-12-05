import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PastePublisher } from "@/components/publish/paste-publisher";
import { NodeLine } from "@/components/motif";
import { Bot } from "@/components/bot";
import { getCurrentUser } from "@/lib/auth/current-user";
import { site } from "@/config/site";
import { safeNextPath } from "@/lib/auth/redirect";
import { getAgentBySlug } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Publier",
  description: `Collez un fichier AGENT.md pour le publier sur ${site.name}.`,
};

export default async function PublishPage({
  searchParams,
}: {
  searchParams: Promise<{ fork?: string }>;
}) {
  const { fork } = await searchParams;
  const configured = isSupabaseConfigured();
  const user = configured ? await getCurrentUser() : null;

  if (configured && !user) {
    const next = fork ? `/publish?fork=${encodeURIComponent(fork)}` : "/publish";
    redirect(`/auth/login?next=${encodeURIComponent(safeNextPath(next))}`);
  }

  let initialText = "";
  let parent: { id: string; name: string; slug: string } | null = null;
  if (fork) {
    const source = await getAgentBySlug(fork);
    if (source) {
      parent = { id: source.id, name: source.name, slug: source.slug };
      initialText = source.content.replace(`slug: ${source.slug}`, `slug: ${source.slug}-fork`);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
      <div className="flex items-end justify-between gap-6">
        <NodeLine className="h-7 w-44" />
        <Bot shape="bean" rotate={-8} className="size-16" />
      </div>
      <h1 className="mt-4 max-w-[14ch] text-[clamp(40px,5vw,68px)] leading-[0.92] font-semibold tracking-[-0.045em]">
        Un fichier, une fiche.
      </h1>
      <p className="mt-4 max-w-xl text-body text-[var(--ink-secondary)]">
        Collez un AGENT.md. Le corps Markdown contient les instructions. Le frontmatter décrit les outils.
      </p>
      <div className="mt-8">
        <PastePublisher configured={configured} initialText={initialText} parent={parent} />
      </div>
    </main>
  );
}
