import NextAuth, { type DefaultSession } from "next-auth";
import GitHub from "next-auth/providers/github";
import { upsertGithubUser } from "@/lib/db/users";

export function authConfigured() {
  return Boolean(process.env.AUTH_SECRET && process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string;
      githubId: string;
    } & DefaultSession["user"];
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET || "build-only-placeholder-secret",
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },
  providers: authConfigured() ? [GitHub] : [],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account?.provider === "github" && account.providerAccountId) {
        const githubProfile = profile as { login?: string; name?: string | null; avatar_url?: string | null } | undefined;
        const saved = await upsertGithubUser({
          githubId: account.providerAccountId,
          username: githubProfile?.login || "utilisateur",
          name: githubProfile?.name ?? null,
          avatarUrl: githubProfile?.avatar_url ?? null,
        });
        token.userId = saved?.id ?? token.userId;
        token.username = saved?.username ?? githubProfile?.login ?? token.username;
        token.githubId = account.providerAccountId;
        token.name = githubProfile?.name ?? token.name;
        token.picture = githubProfile?.avatar_url ?? token.picture;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = String(token.userId ?? "");
      session.user.username = String(token.username ?? "utilisateur");
      session.user.githubId = String(token.githubId ?? "");
      return session;
    },
  },
});
