"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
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
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "/agents", label: "Agents" },
    { href: "/classement", label: "Classement" },
    { href: "/format", label: "Format" },
  ];

  return (
    <header className={`sticky top-0 z-40 bg-canvas/80 backdrop-blur-md ${scrolled ? "border-b border-[var(--border-tertiary)]" : "border-b border-transparent"}`}>
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <Link href="/" className="text-base font-semibold tracking-[-0.03em] text-ink">
          {site.name}
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-[var(--ink-secondary)] transition-colors hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="outline" className="hidden h-9 md:inline-flex">
            <Link href="/publish">Publier</Link>
          </Button>
          {configured && user ? (
            <div className="hidden items-center gap-3 md:flex">
              <Link href={`/u/${user.username}`} className="flex size-8 items-center justify-center rounded-full border border-[var(--border-primary)] text-[10px]" title={user.username}>
                {initials(user.username)}
              </Link>
              <form action="/auth/signout" method="post">
                <button type="submit" className="text-sm text-[var(--ink-secondary)] hover:text-ink">
                  Sortir
                </button>
              </form>
            </div>
          ) : (
            <Button asChild variant="ghost" className="hidden h-9 md:inline-flex">
              <Link href="/auth/login">Se connecter</Link>
            </Button>
          )}
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center md:hidden"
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
          <div className="flex flex-col gap-4">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="text-sm text-ink">
                {link.label}
              </Link>
            ))}
            <Link href="/publish" onClick={() => setOpen(false)} className="text-sm text-ink">
              Publier
            </Link>
            {configured && user ? (
              <>
                <Link href={`/u/${user.username}`} onClick={() => setOpen(false)} className="text-sm text-ink">
                  {user.username}
                </Link>
                <form action="/auth/signout" method="post">
                  <button type="submit" className="text-left text-sm text-[var(--ink-secondary)]">
                    Sortir
                  </button>
                </form>
              </>
            ) : (
              <Link href="/auth/login" onClick={() => setOpen(false)} className="text-sm text-ink">
                Se connecter
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
