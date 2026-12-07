import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PastePublisher } from "@/components/publish/paste-publisher";
import { getCurrentUser } from "@/lib/auth/current-user";
import { site } from "@/config/site";
import { safeNextPath } from "@/lib/auth/redirect";
import { redactAccountIds } from "@/lib/account-privacy";
import { getAgentBySlug } from "@/lib/data";
import { hasDatabase } from "@/lib/db/client";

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
  const configured = hasDatabase();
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
      initialText = redactAccountIds(source.content).replace(`slug: ${source.slug}`, `slug: ${source.slug}-fork`);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
      <h1 className="text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">Publier</h1>
      <p className="mt-3 max-w-xl text-sm text-[var(--ink-secondary)]">Trois étapes. Le fichier doit être complet pour être publié.</p>
      <div className="mt-10">
        <PastePublisher configured={configured} initialText={initialText} parent={parent} />
      </div>
    </main>
  );
}
