import { cache } from "react";
import type { CurrentUser } from "@/lib/data/types";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const user = data.user;
  const { data: profile } = await supabase
    .from("profiles")
    .select("username, avatar_url, github_id")
    .eq("id", user.id)
    .maybeSingle();

  const metadata = user.user_metadata ?? {};
  const usernameFromMetadata =
    typeof metadata.user_name === "string"
      ? metadata.user_name
      : typeof metadata.preferred_username === "string"
        ? metadata.preferred_username
        : null;
  const avatarFromMetadata =
    typeof metadata.avatar_url === "string" ? metadata.avatar_url : null;
  const githubIdentity = user.identities?.find((identity) => identity.provider === "github");
  const providerId = githubIdentity?.identity_data?.provider_id;

  return {
    id: user.id,
    email: user.email ?? null,
    username:
      profile?.username ??
      usernameFromMetadata ??
      user.email?.split("@")[0] ??
      "utilisateur",
    avatarUrl: profile?.avatar_url ?? avatarFromMetadata,
    githubId:
      profile?.github_id ??
      (typeof providerId === "string" ? providerId : null) ??
      githubIdentity?.id ??
      null,
  };
});

export async function ensureProfile(user: CurrentUser) {
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
  if (existing) return;

  let username = user.username
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (username.length < 2) username = "utilisateur";
  username = username.slice(0, 32);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = attempt === 0 ? username : `${username}-${attempt + 1}`;
    const { error } = await supabase.from("profiles").insert({
      id: user.id,
      username: candidate,
      avatar_url: user.avatarUrl,
      github_id: user.githubId,
    });
    if (!error) return;
    if (error.code !== "23505") throw error;
  }
}
