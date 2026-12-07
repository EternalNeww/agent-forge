import type { BuildFile } from "@/lib/build-spec";

const KEEP_TOKENS = new Set([
  "github",
  "gitlab",
  "linkedin",
  "tiktok",
  "youtube",
  "openai",
  "claude",
  "postgres",
  "gmail",
  "slack",
  "notion",
  "figma",
  "outstand",
  "instagram",
  "threads",
  "pillow",
  "python",
]);

function isOpaqueAccountId(token: string) {
  if (!/^[A-Za-z0-9]{4,16}$/.test(token)) return false;
  if (KEEP_TOKENS.has(token.toLowerCase())) return false;
  if (/^\d+$/.test(token)) return false;
  const hasDigit = /\d/.test(token);
  const hasLetter = /[A-Za-z]/.test(token);
  if (hasDigit && hasLetter) return true;
  const uppers = token.replace(/[^A-Z]/g, "").length;
  return uppers >= 2 && /[a-z]/.test(token) && token.length <= 8;
}

/** Replace provider account ids with placeholders. Public @handles are left in the recipe. */
export function redactAccountIds(text: string) {
  return text
    .replace(/\(\s*Outstand\s+[A-Za-z0-9]{3,16}\s*\)/gi, "(Outstand <OUTSTAND_ACCOUNT_ID>)")
    .replace(/\bOutstand\s+([A-Za-z0-9]{3,16})\b/g, (full, id: string) => {
      if (/^(api|mcp|bot)$/i.test(id)) return full;
      return "Outstand <OUTSTAND_ACCOUNT_ID>";
    })
    .replace(/\(([A-Za-z0-9]{4,16})\)/g, (full, id: string) => (isOpaqueAccountId(id) ? "(<ACCOUNT_ID>)" : full));
}

const manualPattern = /copier|coller|copie-colle|copié-coll|manuel|à la main|copy[- ]paste|jamais publi/i;
const apiPattern = /\bapi\b|outstand|\bmcp\b/i;

export type ServiceNeed = {
  service: string;
  method: "API" | "connecteur" | "copier-coller manuel";
};

function cleanServiceName(name: string) {
  return name
    .replace(/@[\w.]+/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+[—-]\s+.*$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function prefer(current: ServiceNeed["method"], next: ServiceNeed["method"]): ServiceNeed["method"] {
  if (current === "copier-coller manuel" || next === "copier-coller manuel") return "copier-coller manuel";
  if (current === "API" || next === "API") return "API";
  return "connecteur";
}

export function serviceNeeds(build: BuildFile): ServiceNeed[] {
  const map = new Map<string, ServiceNeed>();

  function add(rawName: string, method: ServiceNeed["method"]) {
    const service = cleanServiceName(rawName);
    if (!service || service.length < 2) return;
    const key = service.toLowerCase();
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { service, method });
      return;
    }
    existing.method = prefer(existing.method, method);
  }

  for (const agent of build.agents) {
    for (const tool of agent.mcpServers) {
      const blob = `${tool.name} ${tool.purpose} ${tool.setup ?? ""}`;
      const method = manualPattern.test(blob) ? "copier-coller manuel" : "API";
      add(tool.name, method);
    }
    for (const tool of agent.integrations) {
      const blob = `${tool.name} ${tool.purpose} ${tool.setup ?? ""}`;
      const method = manualPattern.test(blob) ? "copier-coller manuel" : apiPattern.test(blob) ? "API" : "connecteur";
      add(tool.name, method);
    }
  }

  for (const line of build.setup.accounts) {
    const manual = manualPattern.test(line);
    if (/outstand/i.test(line)) {
      add("Outstand", manual ? "copier-coller manuel" : "API");
      continue;
    }
    const head = line.split(/\s+[@(]| via /i)[0] ?? line;
    add(head, manual ? "copier-coller manuel" : "connecteur");
  }

  return [...map.values()];
}

export function routineBlurb(prompt: string, name: string) {
  const clean = redactAccountIds(prompt).replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const sentence = clean.split(/(?<=[.!?])\s/)[0] ?? clean;
  const short = sentence.length > 180 ? `${sentence.slice(0, 179).trimEnd()}…` : sentence;
  if (short.toLowerCase() === name.trim().toLowerCase()) return "";
  return short;
}