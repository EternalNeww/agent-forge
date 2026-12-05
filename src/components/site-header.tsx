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
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <ForgeMark className="size-8" />
          <span className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight">Agent-Forge</span>
            <span className="block text-xs text-muted-foreground">Builds d&apos;agents</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild>
            <Link href="/publish">Publier</Link>
          </Button>
          {configured ? (
            user ? (
              <form action="/auth/signout" method="post" className="flex items-center gap-2">
                <span className="hidden max-w-32 truncate text-sm text-muted-foreground sm:inline">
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
            <span className="max-w-44 text-right text-xs text-muted-foreground sm:max-w-none sm:text-sm">
              Connexion bientôt disponible
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
