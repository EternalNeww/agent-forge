"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyInstallButton({
  text,
  label,
  copiedLabel,
  variant = "default",
  className,
}: {
  text: string;
  label: string;
  copiedLabel?: string;
  variant?: "default" | "outline";
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <Button type="button" variant={variant} className={className} onClick={() => void onCopy()}>
      {copied ? (copiedLabel ?? "Copié") : label}
    </Button>
  );
}
