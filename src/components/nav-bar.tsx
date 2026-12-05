"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { ForgeMark } from "@/components/forge-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import type { CurrentUser } from "@/lib/data/types";
import { initials } from "@/lib/format";

export function NavBar({
  configured,
  user,
}: {
  configured: boolean;
  user: CurrentUser | null;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 4);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "/agents", label: "Explorer" },
    { href: "/graph", label: "Graphe" },
    { href: "/classement", label: "Classement" },
  ];

  return (
    <header className={`sticky top-0 z-40 bg-canvas ${scrolled ? "border-b border-[var(--border-tertiary)]" : "border-b border-transparent"}`}>
      <div className="mx-auto flex min-h-14 w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-2.5">
          <ForgeMark className="size-8" />
          <span className="text-title-sm tracking-normal">{site.name}</span>
        </Link>
        <nav className="hidden items-center gap-5 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-chrome text-[var(--ink-secondary)] hover:text-ink">
              {link.label}
            </Link>
          ))}
          <Link href="/agents#recherche" className="font-mono text-hint text-[var(--ink-tertiary)]" title="Recherche">
            /
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild className="hidden md:inline-flex">
            <Link href="/publish">Publier</Link>
          </Button>
          {configured ? (
            user ? (
              <div className="hidden items-center gap-2 md:flex">
                <Link href={`/u/${user.username}`} className="flex size-8 items-center justify-center rounded-full border border-[var(--border-primary)] font-mono text-[10px]" title={user.username}>
                  {initials(user.username)}
                </Link>
                <form action="/auth/signout" method="post">
                  <button type="submit" className="text-chrome text-[var(--ink-secondary)] hover:text-ink">
                    Sortir
                  </button>
                </form>
              </div>
            ) : (
              <Button asChild variant="ghost" className="hidden md:inline-flex">
                <Link href="/auth/login">Connexion</Link>
              </Button>
            )
          ) : (
            <span className="hidden max-w-36 text-right text-hint text-[var(--ink-tertiary)] lg:inline">
              Connexion bientôt disponible
            </span>
          )}
          <button
            type="button"
            className="inline-flex size-8 items-center justify-center rounded-pill md:hidden"
            aria-expanded={open}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X strokeWidth={1.5} /> : <Menu strokeWidth={1.5} />}
          </button>
        </div>
      </div>
      {open ? (
        <div className="border-t border-[var(--border-tertiary)] px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="text-chrome">
                {link.label}
              </Link>
            ))}
            <Link href="/publish" onClick={() => setOpen(false)} className="text-chrome">
              Publier
            </Link>
            <Link href="/agents#recherche" onClick={() => setOpen(false)} className="font-mono text-hint text-[var(--ink-tertiary)]">
              Recherche /
            </Link>
            {configured && user ? (
              <>
                <Link href={`/u/${user.username}`} onClick={() => setOpen(false)} className="text-chrome">
                  {user.username}
                </Link>
                <form action="/auth/signout" method="post">
                  <button type="submit" className="text-left text-chrome text-[var(--ink-secondary)]">
                    Sortir
                  </button>
                </form>
              </>
            ) : null}
            {configured && !user ? (
              <Link href="/auth/login" onClick={() => setOpen(false)} className="text-chrome">
                Connexion
              </Link>
            ) : null}
            {!configured ? <p className="text-hint text-[var(--ink-tertiary)]">Connexion bientôt disponible</p> : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
