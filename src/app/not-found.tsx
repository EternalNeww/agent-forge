import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Page introuvable</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Cette adresse ne correspond à aucune page du catalogue.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Retour aux agents</Link>
      </Button>
    </main>
  );
}
