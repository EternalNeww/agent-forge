import type { Metadata } from "next";
import Link from "next/link";
import { PastePublisher } from "@/components/publish/paste-publisher";
import { getCurrentUser } from "@/lib/auth/current-user";
import { site } from "@/config/site";
import { reviewAgentFile } from "@/lib/agent-file";
import { loadDraft, publishDraftPath } from "@/lib/drafts";
import { hasDatabase } from "@/lib/db/client";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return pageMetadata({
    title: "Brouillon",
    description: `Prévisualisez et publiez un brouillon AGENT.md sur ${site.name}.`,
    path: publishDraftPath(id),
  });
}

export default async function PublishDraftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const configured = hasDatabase();
  const user = configured ? await getCurrentUser() : null;
  const signedIn = !configured || Boolean(user);
  const loginNext = publishDraftPath(id);

  if (!configured) {
    return (
      <main className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
        <h1 className="text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">Brouillon</h1>
        <p className="mt-4 text-sm text-[var(--ink-secondary)]">PostgreSQL est requis pour ouvrir un lien de brouillon.</p>
      </main>
    );
  }

  const draft = await loadDraft(id);
  if (draft.status === "missing") {
    return (
      <main className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
        <h1 className="text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">Brouillon introuvable</h1>
        <p className="mt-4 text-sm text-[var(--ink-secondary)]">Ce lien est invalide ou a déjà été supprimé.</p>
        <Link href="/publish" className="mt-6 inline-block text-sm text-ink underline underline-offset-4">
          Retour à Publier
        </Link>
      </main>
    );
  }

  if (draft.status === "expired") {
    return (
      <main className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
        <h1 className="text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">Brouillon expiré</h1>
        <p className="mt-4 text-sm text-[var(--ink-secondary)]">Les brouillons sont conservés sept jours. Demande un nouvel export à ton agent.</p>
        <Link href="/publish" className="mt-6 inline-block text-sm text-ink underline underline-offset-4">
          Publier manuellement
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
      <h1 className="text-[clamp(40px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em] text-ink">Publier</h1>
      <p className="mt-3 max-w-xl text-sm text-[var(--ink-secondary)]">
        Brouillon reçu de ton agent. Rien n&apos;est public tant que tu ne cliques pas sur Publier.
        {draft.claimed ? " Ce brouillon a déjà été publié une fois, tu peux encore corriger et republier sous un autre slug." : null}
      </p>
      <div className="mt-10">
        <PastePublisher
          configured={configured}
          signedIn={signedIn}
          initialText={draft.content}
          initialReview={await reviewAgentFile(draft.content)}
          parent={null}
          draftId={id}
          loginNext={loginNext}
          showAgentLinkStep={false}
        />
      </div>
    </main>
  );
}