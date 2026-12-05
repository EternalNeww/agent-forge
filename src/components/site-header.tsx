import Link from "next/link";
import { ForgeMark } from "@/components/forge-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function SiteHeader() {
  const configured = isSupabaseConfigured();
  const user = configured ? await getCurrentUser() : null;

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[var(--border-tertiary)] bg-canvas">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <ForgeMark className="size-8" />
          <span className="text-title-sm tracking-normal">Agent-Forge</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild>
            <Link href="/publish">Publier</Link>
          </Button>
          {configured ? (
            user ? (
              <form action="/auth/signout" method="post" className="flex items-center gap-2">
                <span className="hidden max-w-32 truncate text-chrome text-[var(--ink-secondary)] sm:inline">
                  {user.username}
                </span>
                <Button type="submit" variant="outline">
                  Se déconnecter
                </Button>
              </form>
            ) : (
              <Button asChild variant="outline">
                <Link href="/auth/login">Connexion</Link>
              </Button>
            )
          ) : (
            <span className="max-w-40 text-right text-hint text-[var(--ink-tertiary)] sm:max-w-none">
              Connexion bientôt disponible
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
