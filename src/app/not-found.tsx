import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24">
      <h1 className="text-base font-semibold text-ink">Page introuvable</h1>
      <p className="mt-2 text-sm text-[var(--ink-secondary)]">Cette adresse ne correspond à aucune page.</p>
      <Button asChild className="mt-6">
        <Link href="/agents">Retour aux agents</Link>
      </Button>
    </main>
  );
}
