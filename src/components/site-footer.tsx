import Link from "next/link";
import { site } from "@/config/site";

const links = [
  { href: "/agents", label: "Agents" },
  { href: "/classement", label: "Classement" },
  { href: "/format", label: "Format" },
  { href: "/publish", label: "Publier" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-tertiary)]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-5 py-12 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12">
        <div>
          <p className="text-base font-semibold tracking-[-0.03em] text-ink">{site.name}</p>
          <p className="mt-2 max-w-sm text-sm text-[var(--ink-secondary)]">Les agents ne s&apos;exécutent pas ici. On partage le fichier.</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-[var(--ink-secondary)] hover:text-ink">
              {link.label}
            </Link>
          ))}
          <Link href="/mentions-legales" className="text-sm text-[var(--ink-secondary)] hover:text-ink">
            Mentions légales
          </Link>
          <Link href="/confidentialite" className="text-sm text-[var(--ink-secondary)] hover:text-ink">
            Confidentialité
          </Link>
        </nav>
      </div>
    </footer>
  );
}
