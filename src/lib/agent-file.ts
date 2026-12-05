import { CORE_SCHEMA, dump as dumpYaml, load as loadYaml } from "js-yaml";
import { z } from "zod";
import type { AgentTool, ToolType } from "@/lib/data/types";

const MAX_FILE_CHARS = 80_000;

const toolSchema = z.object({
  name: z.string().trim().min(1, "Chaque outil a besoin d'un nom.").max(80),
  type: z.enum(["mcp", "api", "custom"]).optional(),
  description: z.string().trim().max(300).optional(),
});

export const agentFileSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit faire au moins 2 caractères.").max(80),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Le slug ne contient que des minuscules, chiffres et tirets.")
    .max(60)
    .optional(),
  description: z.string().trim().min(10, "La description doit faire au moins 10 caractères.").max(240),
  tags: z.array(z.string().trim().min(1).max(30)).max(8).optional(),
  tools: z.array(toolSchema).max(20).optional(),
  models: z.array(z.string().trim().min(1).max(60)).max(8).optional(),
  version: z.string().trim().min(1).max(20).optional(),
  license: z.string().trim().max(40).optional(),
  body: z
    .string()
    .trim()
    .min(20, "Le corps Markdown doit contenir les instructions (20 caractères minimum).")
    .max(60_000),
});

export type AgentFile = {
  name: string;
  slug: string;
  description: string;
  tags: string[];
  tools: AgentTool[];
  models: string[];
  version: string;
  license: string | null;
  body: string;
};

export type FileIssue = { path: string; message: string };

export type FileReview = {
  file: AgentFile | null;
  errors: FileIssue[];
  blocked: string[];
  warnings: string[];
  hash: string | null;
};

const secretPatterns: { label: string; pattern: RegExp }[] = [
  { label: "clé sk-", pattern: /\bsk-[A-Za-z0-9_\-]{10,}/ },
  { label: "jeton GitHub ghp_", pattern: /\bghp_[A-Za-z0-9]{10,}/ },
  { label: "clé AWS AKIA", pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: "jeton Slack xox", pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}/ },
  { label: "clé privée", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
];

const suspiciousPatterns: { label: string; pattern: RegExp }[] = [
  { label: "commande curl envoyée vers un shell", pattern: /curl[^\n]{0,120}\|\s*(?:ba)?sh/i },
  { label: "décodage base64 exécutable", pattern: /base64\s+-d/i },
  { label: "URL d'exfiltration", pattern: /https?:\/\/(?:webhook\.site|requestbin\.com|pipedream\.net|discord(?:app)?\.com\/api\/webhooks)/i },
];

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(record: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return undefined;
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function normalizeTools(value: unknown): AgentTool[] {
  if (!Array.isArray(value)) return [];
  const tools: AgentTool[] = [];
  for (const item of value) {
    const record = asRecord(item);
    if (!record) continue;
    const name = readString(record, "name");
    if (!name) continue;
    const typeValue = readString(record, "type");
    const type: ToolType = typeValue === "api" || typeValue === "custom" || typeValue === "mcp" ? typeValue : "custom";
    tools.push({
      name,
      type,
      description: readString(record, "description") ?? "",
    });
  }
  return tools;
}

function normalizeStringList(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean);
}

export function parseAgentSource(raw: string): { data: Record<string, unknown>; body: string } | { error: string } {
  const text = raw.replace(/^\uFEFF/, "").trim();
  if (!text) return { error: "Le fichier est vide." };
  if (text.length > MAX_FILE_CHARS) return { error: "Le fichier dépasse 80 000 caractères." };

  if (text.startsWith("---")) {
    const end = text.indexOf("\n---", 3);
    if (end === -1) return { error: "Le frontmatter YAML n'est pas fermé (il manque ---)." };
    const front = text.slice(3, end).trim();
    const body = text.slice(end + 4).replace(/^\n/, "");
    try {
      const loaded = loadYaml(front, { schema: CORE_SCHEMA });
      const data = asRecord(loaded);
      if (!data) return { error: "Le frontmatter doit être un objet YAML." };
      return { data, body };
    } catch {
      return { error: "Le frontmatter YAML est illisible." };
    }
  }

  if (text.startsWith("{")) {
    try {
      const data = asRecord(JSON.parse(text) as unknown);
      if (!data) return { error: "Le JSON doit être un objet." };
      const body = readString(data, "body", "long_description", "longDescription", "instructions") ?? "";
      return { data, body };
    } catch {
      return { error: "Ce JSON est illisible." };
    }
  }

  try {
    const loaded = loadYaml(text, { schema: CORE_SCHEMA });
    const data = asRecord(loaded);
    if (!data) return { error: "Le YAML doit être un objet, ou un fichier AGENT.md avec frontmatter." };
    const body = readString(data, "body", "long_description", "longDescription", "instructions") ?? "";
    return { data, body };
  } catch {
    return { error: "Format inconnu. Collez un AGENT.md (YAML + Markdown), du YAML ou du JSON." };
  }
}

export async function sha256(text: string) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function reviewAgentFile(raw: string): Promise<FileReview> {
  const parsed = parseAgentSource(raw);
  if ("error" in parsed) {
    return { file: null, errors: [{ path: "fichier", message: parsed.error }], blocked: [], warnings: [], hash: null };
  }

  const description =
    readString(parsed.data, "description", "short_description", "shortDescription") ?? "";
  const candidate = {
    name: readString(parsed.data, "name") ?? "",
    slug: readString(parsed.data, "slug"),
    description,
    tags: normalizeStringList(parsed.data.tags),
    tools: normalizeTools(parsed.data.tools),
    models: normalizeStringList(parsed.data.models),
    version: readString(parsed.data, "version"),
    license: readString(parsed.data, "license"),
    body: parsed.body.trim() || description,
  };

  const checked = agentFileSchema.safeParse(candidate);
  if (!checked.success) {
    return {
      file: null,
      errors: checked.error.issues.map((issue) => ({
        path: issue.path.join(".") || "fichier",
        message: issue.message,
      })),
      blocked: [],
      warnings: [],
      hash: null,
    };
  }

  const slug = checked.data.slug || slugify(checked.data.name);
  if (!slug) {
    return {
      file: null,
      errors: [{ path: "slug", message: "Impossible de déduire un slug. Ajoutez-en un." }],
      blocked: [],
      warnings: [],
      hash: null,
    };
  }

  const file: AgentFile = {
    name: checked.data.name,
    description: checked.data.description,
    body: checked.data.body,
    slug,
    tools: (checked.data.tools ?? []).map((tool) => ({
      name: tool.name,
      type: tool.type ?? "custom",
      description: tool.description ?? "",
    })),
    tags: checked.data.tags ?? [],
    models: checked.data.models ?? [],
    version: checked.data.version ?? "0.1.0",
    license: checked.data.license ?? null,
  };

  const blocked = secretPatterns
    .filter((entry) => entry.pattern.test(raw))
    .map((entry) => `Secret détecté (${entry.label}). Retirez-le avant de publier.`);
  const warnings = suspiciousPatterns
    .filter((entry) => entry.pattern.test(raw))
    .map((entry) => `Contenu suspect : ${entry.label}.`);

  return { file, errors: [], blocked, warnings, hash: await sha256(raw.trim()) };
}

export function renderAgentFile(input: {
  name: string;
  slug?: string;
  description: string;
  tags?: string[];
  tools?: AgentTool[];
  models?: string[];
  version?: string;
  license?: string | null;
  body: string;
}) {
  const front: Record<string, unknown> = {
    name: input.name,
    description: input.description,
  };
  if (input.slug) front.slug = input.slug;
  if (input.tags?.length) front.tags = input.tags;
  if (input.tools?.length) front.tools = input.tools;
  if (input.models?.length) front.models = input.models;
  if (input.version) front.version = input.version;
  if (input.license) front.license = input.license;
  const yamlText = dumpYaml(front, { lineWidth: 88, noRefs: true }).trim();
  return `---\n${yamlText}\n---\n\n${input.body.trim()}\n`;
}

export const agentTemplate = renderAgentFile({
  name: "Mon agent",
  description: "Une phrase : ce que cet agent fait, pour qui.",
  tags: ["exemple"],
  tools: [{ name: "recherche", type: "mcp", description: "Cherche des sources sur le web." }],
  models: [],
  version: "0.1.0",
  license: "MIT",
  body: `# Rôle

Tu es un agent spécialisé. Décris ici le comportement exact, les limites, et le format de sortie.

# Déroulé

1. Lire la demande.
2. Utiliser les outils listés dans le frontmatter.
3. Répondre sans inventer de source.

# Limites

Ne publie rien et n'envoie rien vers l'extérieur sans que la personne le demande.`,
});

export const exportPrompt = `Écris un seul fichier AGENT.md qui décrit TA configuration actuelle, pour que quelqu'un d'autre puisse te recréer.

Règles :
- Réponds uniquement avec le fichier, sans commentaire autour.
- Commence par un frontmatter YAML entre --- et ---.
- Champs : name, description (une phrase), tags (liste), tools (liste d'objets name, type mcp|api|custom, description), models (optionnel), version, license (optionnel).
- Après le frontmatter, un corps Markdown qui contient TOUTES tes instructions : rôle, déroulé, limites, format de sortie.
- N'inclus aucun secret, jeton, clé API, ni URL privée.
- Le fichier doit suffire : une personne le colle dans Cursor, Claude Code, Grok Bot ou ChatGPT et l'agent sait quoi faire.

Modèle :

${agentTemplate}`;
