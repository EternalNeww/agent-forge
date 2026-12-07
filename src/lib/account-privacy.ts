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
  "api",
  "mcp",
  "bot",
  "none",
  "null",
  "true",
  "false",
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

function remember(found: Map<string, string>, token: string, placeholder: string) {
  if (!/^[A-Za-z0-9]{3,16}$/.test(token)) return;
  if (KEEP_TOKENS.has(token.toLowerCase())) return;
  if (/^(api|mcp|bot)$/i.test(token)) return;
  if (!found.has(token)) found.set(token, placeholder);
}

/** Ids named in accounts, connectors, or account_id fields anywhere in the document. */
export function collectAccountIds(text: string) {
  const found = new Map<string, string>();
  for (const match of text.matchAll(/\bOutstand\s+([A-Za-z0-9]{3,16})\b/gi)) {
    remember(found, match[1], "<OUTSTAND_ACCOUNT_ID>");
  }
  for (const match of text.matchAll(
    /\b(?:account_id|accountId|provider_account_id|social_account_id)\s*[:=]\s*["']?([A-Za-z0-9]{3,16})/gi,
  )) {
    remember(found, match[1], "<ACCOUNT_ID>");
  }
  for (const match of text.matchAll(/\(([A-Za-z0-9]{4,16})\)/g)) {
    if (isOpaqueAccountId(match[1])) remember(found, match[1], "<ACCOUNT_ID>");
  }
  return found;
}

function applyKnownIds(text: string, found: Map<string, string>) {
  const tokens = [...found.keys()].sort((a, b) => b.length - a.length);
  let out = text;
  for (const token of tokens) {
    const placeholder = found.get(token) ?? "<ACCOUNT_ID>";
    out = out.replace(new RegExp(`\\b${token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g"), placeholder);
  }
  return out;
}

function applyGenericPatterns(text: string) {
  return text
    .replace(/\(\s*Outstand\s+[A-Za-z0-9]{3,16}\s*\)/gi, "(Outstand <OUTSTAND_ACCOUNT_ID>)")
    .replace(/\bOutstand\s+([A-Za-z0-9]{3,16})\b/g, (full, id: string) => {
      if (/^(api|mcp|bot)$/i.test(id)) return full;
      return "Outstand <OUTSTAND_ACCOUNT_ID>";
    })
    .replace(/\(([A-Za-z0-9]{4,16})\)/g, (full, id: string) => (isOpaqueAccountId(id) ? "(<ACCOUNT_ID>)" : full));
}

/**
 * Replace declared account ids everywhere in `text`.
 * Pass `corpus` when `text` is only one field: ids are collected from the whole build.
 */
export function redactAccountIds(text: string, corpus?: string) {
  const body = typeof text === "string" ? text : "";
  const source = typeof corpus === "string" ? corpus : body;
  const found = collectAccountIds(source);
  return applyGenericPatterns(applyKnownIds(body, found));
}

export function redactTree<T>(value: T, corpus: string): T {
  if (typeof value === "string") return redactAccountIds(value, corpus) as T;
  if (Array.isArray(value)) return value.map((item) => redactTree(item, corpus)) as T;
  if (value && typeof value === "object") {
    const copy: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) copy[key] = redactTree(item, corpus);
    return copy as T;
  }
  return value;
}

type PublishedShape = {
  content: string;
  name?: string;
  shortDescription?: string;
  longDescription?: string;
  useCase?: string;
  build?: BuildFile;
  tools?: { name: string; type: string; description: string }[];
};

/** Redact a stored row at read time. The database copy can stay unchanged. */
export function redactPublishedAgent<T extends PublishedShape>(agent: T): T {
  const corpus = [agent.content, agent.longDescription ?? "", agent.build ? JSON.stringify(agent.build) : ""].join("\n");
  return {
    ...agent,
    name: agent.name ? redactAccountIds(agent.name, corpus) : agent.name,
    content: redactAccountIds(agent.content, corpus),
    shortDescription: agent.shortDescription ? redactAccountIds(agent.shortDescription, corpus) : agent.shortDescription,
    longDescription: agent.longDescription ? redactAccountIds(agent.longDescription, corpus) : agent.longDescription,
    useCase: agent.useCase ? redactAccountIds(agent.useCase, corpus) : agent.useCase,
    build: agent.build ? redactTree(agent.build, corpus) : agent.build,
    tools: agent.tools ? redactTree(agent.tools, corpus) : agent.tools,
  };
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
    .replace(/<[^>]+>/g, "")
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
    if (/^<.+>$/.test(service)) return;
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

const LEAKED_IDS = ["4T4ti", "INewX", "yE6Pj"];

export function assertNoLeakedIds(text: string) {
  return LEAKED_IDS.filter((id) => text.includes(id));
}