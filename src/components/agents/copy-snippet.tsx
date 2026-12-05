"use client";

import { useState } from "react";

export function CopySnippet({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-border bg-canvas px-3 py-2">
      <code className="text-sm text-ink">{text}</code>
      <button type="button" onClick={() => void onCopy()} className="shrink-0 text-sm text-ink underline underline-offset-4">
        {copied ? "Copié" : "Copier"}
      </button>
    </div>
  );
}
