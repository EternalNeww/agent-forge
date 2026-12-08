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

const STRUCTURAL_WORDS = new Set([
  "account",
  "accounts",
  "purpose",
  "type",
  "types",
  "name",
  "slug",
  "from",
  "payload",
  "condition",
  "trigger",
  "triggers",
  "schedule",
  "cron",
  "manual",
  "events",
  "model",
  "setup",
  "package",
  "scopes",
  "content",
  "description",
  "summary",
  "format",
  "tags",
  "links",
  "build",
  "agents",
  "connections",
  "workflow",
  "skills",
  "routines",
  "prompt",
  "role",
  "platform",
  "order",
  "title",
  "detail",
  "timezone",
  "timing",
  "theme",
  "text",
  "items",
  "kicker",
  "hook",
  "body",
  "list",
  "takeaway",
  "connector",
  "connecteur",
  "compte",
  "null",
  "true",
  "false",
  "none",
]);

/** Real account ids are opaque tokens, never dictionary words or schema keys. */
export function isOpaqueAccountId(token: string) {
  if (!/^[A-Za-z0-9]{4,16}$/.test(token)) return false;
  const lower = token.toLowerCase();
  if (KEEP_TOKENS.has(lower) || STRUCTURAL_WORDS.has(lower)) return false;
  if (/^\d+$/.test(token)) return false;
  const hasDigit = /\d/.test(token);
  const hasLetter = /[A-Za-z]/.test(token);
  if (hasDigit && hasLetter) return true;
  const uppers = token.replace(/[^A-Z]/g, "").length;
  return uppers >= 2 && /[a-z]/.test(token) && token.length <= 8;
}

function remember(found: Map<string, string>, token: string, placeholder: string) {
  if (!isOpaqueAccountId(token)) return;
  if (!found.has(token)) found.set(token, placeholder);
}

/**
 * Ids named on the same line as Outstand, an account_id field, or parentheses.
 * Matching stops at the line break so the next YAML key is never captured.
 */
export function collectAccountIds(text: string) {
  const found = new Map<string, string>();
  for (const line of text.split("\n")) {
    for (const match of line.matchAll(/\bOutstand[ \t]+([A-Za-z0-9]{4,16})\b/gi)) {
      remember(found, match[1], "<OUTSTAND_ACCOUNT_ID>");
    }
    for (const match of line.matchAll(
      /\b(?:account_id|accountId|provider_account_id|social_account_id)\s*[:=]\s*["']?([A-Za-z0-9]{4,16})/gi,
    )) {
      remember(found, match[1], "<ACCOUNT_ID>");
    }
    for (const match of line.matchAll(/\(([A-Za-z0-9]{4,16})\)/g)) {
      remember(found, match[1], "<ACCOUNT_ID>");
    }
    for (const match of line.matchAll(/\b(?:TikTok|Instagram|Threads)[ \t]+([A-Za-z0-9]{4,16})\b/g)) {
      remember(found, match[1], "<OUTSTAND_ACCOUNT_ID>");
    }
  }
  return found;
}

function isStructuralKey(whole: string, offset: number, length: number) {
  const before = whole.slice(0, offset);
  const after = whole.slice(offset + length);
  if (/^\s*:/.test(after) && /(?:^|\n)[ \t]*$/.test(before)) return true;
  if (whole[offset - 1] === '"' && after.startsWith('":')) return true;
  if (whole[offset - 1] === "'" && after.startsWith("':")) return true;
  return false;
}

function applyKnownIds(text: string, found: Map<string, string>) {
  const tokens = [...found.keys()].sort((a, b) => b.length - a.length);
  let out = text;
  for (const token of tokens) {
    const placeholder = found.get(token) ?? "<ACCOUNT_ID>";
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`\\b${escaped}\\b`, "g"), (match, offset: number, whole: string) => {
      if (isStructuralKey(whole, offset, match.length)) return match;
      return placeholder;
    });
  }
  return out;
}

function applyGenericPatterns(text: string) {
  return text
    .split("\n")
    .map((line) =>
      line
        .replace(/\(\s*Outstand[ \t]+([A-Za-z0-9]{4,16})[ \t]*\)/gi, (full, id: string) =>
          isOpaqueAccountId(id) ? "(Outstand <OUTSTAND_ACCOUNT_ID>)" : full,
        )
        .replace(/\bOutstand[ \t]+([A-Za-z0-9]{4,16})\b/g, (full, id: string) =>
          isOpaqueAccountId(id) ? "Outstand <OUTSTAND_ACCOUNT_ID>" : full,
        )
        .replace(/\(([A-Za-z0-9]{4,16})\)/g, (full, id: string) => (isOpaqueAccountId(id) ? "(<ACCOUNT_ID>)" : full)),
    )
    .join("\n");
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
  method: "API" | "connecteur" | "copier-coller manuel" | "compte";
};

const skipAccountLine = /^(aucun compte|pas de compte|no account|none required|rien à brancher)\b/i;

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
    const trimmed = line.trim();
    if (!trimmed || skipAccountLine.test(trimmed)) continue;
    const manual = manualPattern.test(trimmed);
    if (/outstand/i.test(trimmed)) {
      add("Outstand", manual ? "copier-coller manuel" : "API");
      continue;
    }
    const head = trimmed.split(/\s+[@(]| via /i)[0] ?? trimmed;
    add(head, manual ? "copier-coller manuel" : "compte");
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

const PLACEHOLDER = "<OUTSTAND_ACCOUNT_ID>";

/**
 * Undo a previous redaction that replaced schema keys and the word "account"
 * with one shared placeholder. Real ids stay masked. Idempotent.
 */
export function repairStoredAgentText(text: string) {
  let out = text.replace(/^([ \t]*)(model|setup|cost):.*À COMPLÉTER.*$/gm, "$1$2: null");

  const lines = out.split("\n");
  let section = "";
  for (let index = 0; index < lines.length; index += 1) {
    const trimmed = lines[index].trim();
    if (/^(mcp_servers|integrations):/.test(trimmed)) section = "tool";
    else if (/^connections:/.test(trimmed)) section = "connection";
    else if (/^triggers:/.test(trimmed)) section = "triggers";
    else if (/^trigger:/.test(trimmed)) section = "trigger";
    else if (/^(workflow|setup|example_run|skills|routines|agents|build):/.test(trimmed)) section = "";
    const keyLine = lines[index].match(/^([ \t]*)<OUTSTAND_ACCOUNT_ID>:(.*)$/);
    if (!keyLine) continue;
    const key = section === "connection" || section === "trigger" ? "type" : "purpose";
    lines[index] = `${keyLine[1]}${key}:${keyLine[2]}`;
  }
  out = lines.join("\n");

  out = out.replace(/"<OUTSTAND_ACCOUNT_ID>"(\s*:)/g, '"type"$1');
  out = out.replace(/\.get\("<OUTSTAND_ACCOUNT_ID>"/g, '.get("type"');
  out = out.replace(/\(Outstand <OUTSTAND_ACCOUNT_ID> id <OUTSTAND_ACCOUNT_ID>/g, `(Outstand account id ${PLACEHOLDER}`);
  out = out.replace(
    /through the Outstand <OUTSTAND_ACCOUNT_ID> on his personal Threads <OUTSTAND_ACCOUNT_ID>/g,
    "through the Outstand API on his personal Threads account",
  );
  out = out.replace(
    /If Outstand <OUTSTAND_ACCOUNT_ID> errors suggesting the <OUTSTAND_ACCOUNT_ID> is restricted/g,
    "If Outstand returns errors suggesting the account is restricted",
  );
  out = out.replace(/Si Outstand <OUTSTAND_ACCOUNT_ID> une erreur/g, "Si Outstand renvoie une erreur");
  out = out.replace(/Threads <OUTSTAND_ACCOUNT_ID> got flagged/g, "Threads account got flagged");
  out = out.replace(/small <OUTSTAND_ACCOUNT_ID>/g, "small account");
  out = out.replace(/X <OUTSTAND_ACCOUNT_ID> verified/g, "X account verified");
  out = out.replace(/scheduled on <OUTSTAND_ACCOUNT_ID> for today/g, "scheduled on that account for today");
  out = out.replace(/per <OUTSTAND_ACCOUNT_ID>/g, "per account");
  out = out.replace(/tradylist <OUTSTAND_ACCOUNT_ID>/gi, "tradylist account");
  out = out.replace(/in Outstand <OUTSTAND_ACCOUNT_ID>\./g, "in Outstand account.");
  out = out.replace(/\bAJAR7\b/g, PLACEHOLDER);
  return out;
}

const LEAKED_IDS = ["4T4ti", "INewX", "yE6Pj"];

export function assertNoLeakedIds(text: string) {
  return LEAKED_IDS.filter((id) => text.includes(id));
}