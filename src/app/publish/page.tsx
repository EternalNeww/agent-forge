import type { Metadata } from "next";
import { PastePublisher } from "@/components/publish/paste-publisher";
import { getCurrentUser } from "@/lib/auth/current-user";
import { site } from "@/config/site";
import { redactAccountIds } from "@/lib/account-privacy";
import { getAgentBySlug } from "@/lib/data";
import { hasDatabase } from "@/lib/db/client";
import { reviewAgentFile } from "@/lib/agent-file";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Publier",
  description: `Collez un fichier AGENT.md pour le publier sur ${site.name}.`,
  path: "/publish",
});

export default async function PublishPage({
  searchParams,
}: {
  searchParams: Promise<{ fork?: string }>;
}) {
  const { fork } = await searchParams;
  const configured = hasDatabase();
  const user = configured ? await getCurrentUser() : null;
  const signedIn = !configured || Boolean(user);

  let initialText = "";
  let initialReview = null;
  let parent: { id: string; name: string; slug: string } | null = null;
  if (fork) {
    const source = await getAgentBySlug(fork);
    if (source) {
      parent = { id: source.id, name: source.name, slug: source.slug };
      initialText = redactAccountIds(source.content).replace(`slug: ${source.slug}`, `slug: ${source.slug}-fork`);
      initialReview = await reviewAgentFile(initialText);
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
      <h1 className="text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">Publier</h1>
      <p className="mt-3 max-w-xl text-sm text-[var(--ink-secondary)]">
        Trois étapes. Ton agent peut t&apos;envoyer un lien de brouillon ou le fichier à coller. Rien ne sort sans ton clic.
      </p>
      <div className="mt-10">
        <PastePublisher
          configured={configured}
          signedIn={signedIn}
          initialText={initialText}
          initialReview={initialReview}
          parent={parent}
          loginNext={fork ? `/publish?fork=${fork}` : "/publish"}
        />
      </div>
    </main>
  );
}
