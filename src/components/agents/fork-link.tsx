"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ForkLink({ slug, variant = "outline" }: { slug: string; variant?: "default" | "outline" }) {
  const router = useRouter();
  const [splitting, setSplitting] = useState(false);

  return (
    <Button
      type="button"
      variant={variant}
      className={splitting ? "fork-split" : undefined}
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const href = `/publish?fork=${slug}`;
        if (reduce) {
          router.push(href);
          return;
        }
        setSplitting(true);
        window.setTimeout(() => router.push(href), 260);
      }}
    >
      <span className="fork-mark" aria-hidden="true" />
      {splitting ? "Fork…" : "Forker"}
    </Button>
  );
}
