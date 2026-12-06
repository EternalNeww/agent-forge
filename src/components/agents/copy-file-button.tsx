"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyFileButton({
  slug,
  label = "Copier",
  variant = "default",
  className,
}: {
  slug: string;
  label?: string;
  variant?: "default" | "outline";
  className?: string;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [burst, setBurst] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function onCopy() {
    setError(null);
    const response = await fetch(`/api/agents/${slug}/copy`, { method: "POST" });
    const data = (await response.json()) as { ok: boolean; content?: string; error?: string };
    if (!data.ok || !data.content) {
      setError(data.error ?? "Copie impossible.");
      return;
    }
    await navigator.clipboard.writeText(data.content);
    setCopied(true);
    setBurst((value) => value + 1);
    router.refresh();
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <span className="relative flex w-full flex-col items-stretch">
      {burst > 0 ? <span key={burst} className="copy-burst" aria-hidden="true" /> : null}
      <Button type="button" variant={variant} className={className} onClick={() => void onCopy()}>
        {copied ? <Check strokeWidth={1.5} /> : null}
        {copied ? "Fichier copié" : label}
      </Button>
      {error ? <span className="mt-1 text-hint text-destructive">{error}</span> : null}
    </span>
  );
}
