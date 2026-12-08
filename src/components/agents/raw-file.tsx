"use client";

import { useState } from "react";

export function RawFile({ content, hash }: { content: string; hash: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" className="text-chrome text-[var(--ink-secondary)] underline-offset-4 hover:underline" onClick={() => setOpen((value) => !value)}>
        {open ? "Masquer le fichier" : "Voir le fichier brut"}
      </button>
      {open ? (
        <div className="mt-3">
          <p className="mb-2 font-mono text-hint text-[var(--ink-tertiary)]">sha256 {hash}</p>
          <pre className="max-h-[480px] overflow-auto rounded-panel border border-border bg-pane p-4 font-mono text-[13px] leading-6">{content}</pre>
        </div>
      ) : null}
    </div>
  );
}
