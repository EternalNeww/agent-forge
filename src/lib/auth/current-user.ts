import { cache } from "react";
import { auth } from "@/auth";
import type { CurrentUser } from "@/lib/data/types";
import { getGithubUser } from "@/lib/db/users";

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!process.env.AUTH_SECRET) return null;
  const session = await auth();
  const sessionUser = session?.user;
  if (!sessionUser?.githubId) return null;

  const saved = process.env.DATABASE_URL ? await getGithubUser(sessionUser.githubId) : null;

  return {
    id: saved?.id || sessionUser.id,
    email: sessionUser.email ?? null,
    username: saved?.username || sessionUser.username || "utilisateur",
    avatarUrl: saved?.avatarUrl ?? sessionUser.image ?? null,
    githubId: sessionUser.githubId,
  };
});
