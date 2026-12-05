"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Agent } from "@/lib/data/types";
import { agentToConfig } from "@/lib/validation/agent";

export function CopyConfigButton({ agent }: { agent: Agent }) {
  const [copied, setCopied] = useState(false);
  const [burst, setBurst] = useState(0);

  async function onCopy() {
    await navigator.clipboard.writeText(JSON.stringify(agentToConfig(agent), null, 2));
    setCopied(true);
    setBurst((value) => value + 1);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <span className="relative inline-flex">
      {burst > 0 ? <span key={burst} className="copy-burst" aria-hidden="true" /> : null}
      <Button type="button" variant="outline" onClick={onCopy}>
        {copied ? <Check strokeWidth={1.5} /> : <Copy strokeWidth={1.5} />}
        {copied ? "Config copiée" : "Copier la config"}
      </Button>
    </span>
  );
}
