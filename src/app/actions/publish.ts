"use server";

import { redactAccountIds } from "@/lib/account-privacy";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createAgent, getAgentBySlug, listAgents } from "@/lib/data";
import { flattenModels, flattenTools, reviewAgentFile, type FileReview } from "@/lib/agent-file";
import { claimDraft, DRAFT_MAX_BYTES } from "@/lib/drafts";
import { hasDatabase } from "@/lib/db/client";
import { consumeRateLimit } from "@/lib/rate-limit";

export type PublishSourceResult =
  | { ok: true; slug: string }
  | { ok: false; error: string; review?: FileReview };

export async function publishSource(input: {
  raw: string;
  confirmWarnings: boolean;
  parentId: string | null;
  draftId?: string | null;
}): Promise<PublishSourceResult> {
  if (input.raw.length > DRAFT_MAX_BYTES) {
    return { ok: false, error: `Fichier trop lourd (max ${DRAFT_MAX_BYTES} octets).` };
  }
  const raw = redactAccountIds(input.raw);
  const review = await reviewAgentFile(raw);
  if (review.errors.length || !review.file) {
    return { ok: false, error: review.errors[0]?.message ?? "Fichier invalide.", review };
  }
  if (review.blocked.length) {
    return { ok: false, error: review.blocked[0], review };
  }
  if (review.warnings.length && !input.confirmWarnings) {
    return { ok: false, error: "Confirmez l'avertissement pour publier.", review };
  }
  if (!hasDatabase()) {
    return {
      ok: false,
      error: "Fichier valide. La publication sera enregistrée quand PostgreSQL sera configuré.",
      review,
    };
  }

  const user = await getCurrentUser();
  if (!user?.id) return { ok: false, error: "Connectez-vous pour publier." };

  const publishAllowed = await consumeRateLimit({
    bucket: "publish:user",
    key: user.id,
    limit: 10,
    windowMs: 60 * 60 * 1000,
  });
  if (!publishAllowed) {
    return { ok: false, error: "Trop de publications. Réessayez dans une heure." };
  }

  if (input.parentId) {
    const catalogue = await listAgents();
    if (!catalogue.some((agent) => agent.id === input.parentId)) {
      return { ok: false, error: "L'agent d'origine est introuvable." };
    }
  }

  const existing = await getAgentBySlug(review.file.slug);
  if (existing) return { ok: false, error: "Ce slug est déjà utilisé." };

  try {
    const agent = await createAgent(
      {
        slug: review.file.slug,
        name: review.file.name,
        shortDescription: review.file.summary,
        longDescription: review.file.agents.map((agent) => agent.instructions).join("\n\n"),
        useCase: review.file.summary,
        models: flattenModels(review.file),
        tools: flattenTools(review.file),
        configUrl: null,
        tags: review.file.tags,
        version: review.file.version,
        parentId: input.parentId,
        content: raw.trim(),
        contentHash: review.hash ?? "",
        license: review.file.license,
        verified: review.file.score === 100,
        suspicious: review.warnings.length > 0,
        build: review.file,
      },
      user.id,
    );
    if (input.draftId) await claimDraft(input.draftId, user.id);
    return { ok: true, slug: agent.slug };
  } catch (error) {
    const code =
      typeof error === "object" && error && "code" in error
        ? String(error.code)
        : typeof error === "object" && error && "cause" in error && typeof error.cause === "object" && error.cause && "code" in error.cause
          ? String(error.cause.code)
          : "";
    if (code === "23505") return { ok: false, error: "Ce slug est déjà utilisé." };
    return { ok: false, error: "Publication impossible pour le moment." };
  }
}
