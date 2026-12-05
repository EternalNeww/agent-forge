import Link from "next/link";
import { Bot } from "@/components/bot";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center">
      <Bot shape="drop" rotate={10} className="mx-auto mb-4 size-20" />
      <h1 className="text-title-md">Page introuvable</h1>
      <p className="mt-2 text-body text-[var(--ink-secondary)]">
        Cette adresse ne correspond à aucune page du catalogue.
      </p>
      <Button asChild className="mt-6">
        <Link href="/agents">Retour aux agents</Link>
      </Button>
    </main>
  );
}
