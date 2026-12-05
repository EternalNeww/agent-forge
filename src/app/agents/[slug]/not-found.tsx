import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AgentNotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Cet agent n&apos;existe pas</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Le lien est peut-être ancien, ou le slug a changé.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Retour aux agents</Link>
      </Button>
    </main>
  );
}
