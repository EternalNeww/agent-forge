"use server";

import { ensureProfile, getCurrentUser } from "@/lib/auth/current-user";
import { createAgent, getAgentBySlug } from "@/lib/data";
import { reviewAgentFile, type FileReview } from "@/lib/agent-file";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type PublishSourceResult =
  | { ok: true; slug: string }
  | { ok: false; error: string; review?: FileReview };

export async function publishSource(input: {
  raw: string;
  confirmWarnings: boolean;
  parentId: string | null;
}): Promise<PublishSourceResult> {
  const review = await reviewAgentFile(input.raw);
  if (review.errors.length || !review.file) {
    return { ok: false, error: review.errors[0]?.message ?? "Fichier invalide.", review };
  }
  if (review.blocked.length) {
    return { ok: false, error: review.blocked[0], review };
  }
  if (review.warnings.length && !input.confirmWarnings) {
    return { ok: false, error: "Confirmez l'avertissement pour publier.", review };
  }
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: "Fichier valide. La publication sera enregistrée quand Supabase sera configuré.",
      review,
    };
  }

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Connectez-vous pour publier." };

  if (input.parentId) {
    const supabase = await createClient();
    const { data } = await supabase.from("agents").select("id").eq("id", input.parentId).maybeSingle();
    if (!data) return { ok: false, error: "L'agent d'origine est introuvable." };
  }

  const existing = await getAgentBySlug(review.file.slug);
  if (existing) return { ok: false, error: "Ce slug est déjà utilisé." };

  try {
    await ensureProfile(user);
    const agent = await createAgent(
      {
        slug: review.file.slug,
        name: review.file.name,
        shortDescription: review.file.description,
        longDescription: review.file.body,
        useCase: review.file.description,
        models: review.file.models,
        tools: review.file.tools,
        configUrl: null,
        tags: review.file.tags,
        version: review.file.version,
        parentId: input.parentId,
        content: input.raw.trim(),
        contentHash: review.hash ?? "",
        license: review.file.license,
        verified: true,
        suspicious: review.warnings.length > 0,
      },
      user.id,
    );
    return { ok: true, slug: agent.slug };
  } catch {
    return { ok: false, error: "Publication impossible pour le moment." };
  }
}
