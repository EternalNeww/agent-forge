import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PublishForm } from "@/components/publish/publish-form";
import { getCurrentUser } from "@/lib/auth/current-user";
import { safeNextPath } from "@/lib/auth/redirect";
import { getAgentBySlug, suggestForkSlug } from "@/lib/data";
import { bumpVersion } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formFromAgent } from "@/lib/validation/agent";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Publier un agent",
  description: "Décrivez un build d'agent, ou importez un fichier JSON ou YAML.",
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

  let initial;
  let parentName: string | null = null;
  let parentSlug: string | null = null;

  if (fork) {
    const parent = await getAgentBySlug(fork);
    if (parent) {
      parentName = parent.name;
      parentSlug = parent.slug;
      const slug = await suggestForkSlug(parent.slug);
      initial = formFromAgent(parent, {
        slug,
        version: bumpVersion(parent.version),
        parentId: parent.id,
      });
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 max-w-2xl space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Publier un agent</h1>
        <p className="text-muted-foreground">
          Décrivez le build, les modèles et les connexions. Vous pouvez aussi importer un fichier
          de config pour préremplir le formulaire.
        </p>
      </div>
      <PublishForm
        configured={configured}
        initial={initial}
        parentName={parentName}
        parentSlug={parentSlug}
        authorName={user?.username ?? null}
      />
    </main>
  );
}
