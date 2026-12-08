"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { publishMessage } from "@/lib/share-doc";

export function ShareBuildButton({
  label = "Copier le prompt d'export",
  variant = "default",
}: {
  label?: string;
  variant?: "default" | "outline";
}) {
  const [copied, setCopied] = useState(false);
  const [burst, setBurst] = useState(0);

  async function onCopy() {
    await navigator.clipboard.writeText(publishMessage());
    setCopied(true);
    setBurst((value) => value + 1);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <span className="relative inline-flex">
      {burst > 0 ? <span key={burst} className="copy-burst" aria-hidden="true" /> : null}
      <Button type="button" variant={variant} size="lg" className="h-11 px-4" onClick={() => void onCopy()}>
        {copied ? "Prompt copié" : label}
      </Button>
    </span>
  );
}
