"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Une erreur est survenue</h1>
      <p className="mt-2 text-sm text-muted-foreground">Le catalogue n&apos;a pas pu être affiché.</p>
      <Button type="button" className="mt-6" onClick={() => reset()}>
        Réessayer
      </Button>
    </main>
  );
}
