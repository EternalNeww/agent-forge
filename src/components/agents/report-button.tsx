"use client";

import { useState } from "react";

export function ReportButton({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    const response = await fetch(`/api/agents/${slug}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    const data = (await response.json()) as { ok: boolean; error?: string };
    if (!data.ok) {
      setError(data.error ?? "Signalement impossible.");
      return;
    }
    setSent(true);
    setOpen(false);
  }

  if (sent) return <p className="text-hint text-[var(--ink-tertiary)]">Signalement envoyé.</p>;

  return (
    <div className="text-hint">
      <button type="button" className="text-[var(--ink-tertiary)] underline-offset-4 hover:underline" onClick={() => setOpen((value) => !value)}>
        Signaler
      </button>
      {open ? (
        <div className="mt-2 flex flex-col gap-2">
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Que faut-il regarder ?"
            className="min-h-20 rounded-control border border-input bg-pane p-2 text-chrome"
          />
          {error ? <p className="text-destructive">{error}</p> : null}
          <button type="button" className="self-start text-ink" onClick={() => void onSubmit()}>
            Envoyer
          </button>
        </div>
      ) : null}
    </div>
  );
}
