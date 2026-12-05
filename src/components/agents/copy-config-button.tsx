"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Agent } from "@/lib/data/types";
import { agentToConfig } from "@/lib/validation/agent";

export function CopyConfigButton({ agent }: { agent: Agent }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    await navigator.clipboard.writeText(JSON.stringify(agentToConfig(agent), null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button type="button" variant="outline" onClick={onCopy}>
      {copied ? <Check /> : <Copy />}
      {copied ? "Config copiée" : "Copier la config"}
    </Button>
  );
}
