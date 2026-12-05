"use server";

import { ensureProfile, getCurrentUser } from "@/lib/auth/current-user";
import { createAgent } from "@/lib/data";
import { agentFormSchema, draftFromForm } from "@/lib/validation/agent";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type PublishResult =
  | { ok: true; slug: string }
  | { ok: false; error: string };

function messageFromUnknown(error: unknown) {
  if (typeof error === "object" && error && "code" in error && error.code === "23505") {
    return "Ce slug est déjà utilisé.";
  }
  return "Publication impossible pour le moment.";
}

export async function publishAgent(input: unknown): Promise<PublishResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: "La publication nécessite un projet Supabase configuré.",
    };
  }

  const parsed = agentFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Certains champs sont invalides." };
  }

  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Connectez-vous pour publier un agent." };
  }

  const draft = draftFromForm(parsed.data);
  if (draft.parentId) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("agents")
      .select("id")
      .eq("id", draft.parentId)
      .maybeSingle();
    if (error || !data) return { ok: false, error: "L'agent d'origine est introuvable." };
  }

  try {
    await ensureProfile(user);
    const agent = await createAgent(draft, user.id);
    return { ok: true, slug: agent.slug };
  } catch (error) {
    return { ok: false, error: messageFromUnknown(error) };
  }
}

export async function uploadAgentConfig(
  formData: FormData,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase n'est pas configuré." };
  }
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Connectez-vous pour envoyer un fichier." };

  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, error: "Fichier manquant." };
  if (file.size > 512_000) return { ok: false, error: "Le fichier dépasse 512 Ko." };

  const lower = file.name.toLowerCase();
  const extension = lower.endsWith(".yaml") || lower.endsWith(".yml") ? "yaml" : "json";
  const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
  const supabase = await createClient();
  const { error } = await supabase.storage.from("agent-configs").upload(path, file, {
    contentType: file.type || (extension === "yaml" ? "application/yaml" : "application/json"),
    upsert: false,
  });
  if (error) return { ok: false, error: "L'envoi du fichier a échoué." };

  const { data } = supabase.storage.from("agent-configs").getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}
