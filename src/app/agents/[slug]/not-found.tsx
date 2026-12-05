import Link from "next/link";
import { NodeLine } from "@/components/motif";
import { Button } from "@/components/ui/button";

export default function AgentNotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center">
      <NodeLine className="mx-auto mb-6 h-6 w-24" />
      <h1 className="text-title-md">Cet agent n&apos;existe pas</h1>
      <p className="mt-2 text-body text-[var(--ink-secondary)]">
        Le lien est peut-être ancien, ou le slug a changé.
      </p>
      <Button asChild className="mt-6">
        <Link href="/agents">Retour aux agents</Link>
      </Button>
    </main>
  );
}
