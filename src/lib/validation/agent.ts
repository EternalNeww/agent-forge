import { CORE_SCHEMA, load as loadYaml } from "js-yaml";
import { z } from "zod";
import type { Agent, AgentDraft, AgentTool, ToolType } from "@/lib/data/types";

const toolTypes = ["mcp", "api", "custom"] as const;

export const toolSchema = z.object({
  name: z.string().trim().min(1, "Nom d'outil requis").max(80, "80 caractères maximum"),
  type: z.enum(toolTypes),
  description: z
    .string()
    .trim()
    .min(1, "Description d'outil requise")
    .max(300, "300 caractères maximum"),
});

export const agentFormSchema = z.object({
  name: z.string().trim().min(2, "2 caractères minimum").max(80, "80 caractères maximum"),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Utilisez des minuscules, des chiffres et des tirets",
    )
    .max(60, "60 caractères maximum"),
  shortDescription: z
    .string()
    .trim()
    .min(10, "10 caractères minimum")
    .max(200, "200 caractères maximum"),
  longDescription: z
    .string()
    .trim()
    .min(20, "Décrivez l'agent en Markdown (20 caractères minimum)")
    .max(20000, "20 000 caractères maximum"),
  useCase: z
    .string()
    .trim()
    .min(5, "Précisez le cas d'usage")
    .max(500, "500 caractères maximum"),
  models: z
    .array(z.string().trim().min(1).max(60))
    .min(1, "Ajoutez au moins un modèle")
    .max(8, "8 modèles maximum"),
  tools: z.array(toolSchema).min(1, "Ajoutez au moins un outil").max(20, "20 outils maximum"),
  configUrl: z.union([
    z.string().trim().url("URL invalide"),
    z.literal(""),
  ]),
  tags: z
    .array(z.string().trim().min(1).max(30))
    .min(1, "Ajoutez au moins un tag")
    .max(8, "8 tags maximum"),
  version: z.string().trim().min(1, "Version requise").max(20, "20 caractères maximum"),
  parentId: z.string().uuid().nullable(),
});

export type AgentFormValues = z.infer<typeof agentFormSchema>;

export const emptyAgentForm: AgentFormValues = {
  name: "",
  slug: "",
  shortDescription: "",
  longDescription: "",
  useCase: "",
  models: [],
  tools: [{ name: "", type: "mcp", description: "" }],
  configUrl: "",
  tags: [],
  version: "0.1.0",
  parentId: null,
};

export function draftFromForm(values: AgentFormValues): AgentDraft {
  return {
    slug: values.slug,
    name: values.name,
    shortDescription: values.shortDescription,
    longDescription: values.longDescription,
    useCase: values.useCase,
    models: values.models,
    tools: values.tools,
    configUrl: values.configUrl || null,
    tags: values.tags,
    version: values.version,
    parentId: values.parentId,
    content: "",
    contentHash: "",
    license: null,
    verified: false,
    suspicious: false,
    build: {
      format: "agenticsfoundry/v1",
      slug: values.slug,
      name: values.name,
      summary: values.shortDescription,
      category: "general",
      notes: null,
      license: null,
      version: values.version,
      tags: values.tags,
      agents: [],
      connections: [],
      schedule: { cron: null, frequency: null, events: [], manual: true },
      workflow: [],
      setup: { prerequisites: [], steps: [], env: [], accounts: [], cost: null, test: null, limits: null },
      exampleRun: { input: "", output: "" },
      skills: [],
      routines: [],
      links: [],
      integrationsNone: false,
      partial: false,
      score: 0,
      checklist: [],
    },
  };
}

export function formFromAgent(agent: Agent, overrides: Partial<AgentFormValues> = {}): AgentFormValues {
  return {
    name: agent.name,
    slug: agent.slug,
    shortDescription: agent.shortDescription,
    longDescription: agent.longDescription,
    useCase: agent.useCase,
    models: agent.models,
    tools: agent.tools,
    configUrl: agent.configUrl ?? "",
    tags: agent.tags,
    version: agent.version,
    parentId: agent.parentId,
    ...overrides,
  };
}

export function agentToConfig(agent: Pick<
  Agent,
  | "name"
  | "slug"
  | "shortDescription"
  | "longDescription"
  | "useCase"
  | "models"
  | "tools"
  | "configUrl"
  | "tags"
  | "version"
>) {
  return {
    name: agent.name,
    slug: agent.slug,
    short_description: agent.shortDescription,
    long_description: agent.longDescription,
    use_case: agent.useCase,
    models: agent.models,
    tools: agent.tools,
    config_url: agent.configUrl,
    tags: agent.tags,
    version: agent.version,
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(record: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string") return value;
  }
  return undefined;
}

function readStringList(record: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
      return value.map((item) => item.trim()).filter(Boolean);
    }
  }
  return undefined;
}

function readTools(record: Record<string, unknown>): AgentTool[] | undefined {
  const value = record.tools;
  if (!Array.isArray(value)) return undefined;
  const tools: AgentTool[] = [];
  for (const item of value) {
    const tool = asRecord(item);
    if (!tool) continue;
    const name = readString(tool, "name");
    const description = readString(tool, "description");
    const type = readString(tool, "type");
    if (!name || !description || !type || !toolTypes.includes(type as ToolType)) continue;
    tools.push({ name, description, type: type as ToolType });
  }
  return tools;
}

function parseRaw(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) throw new Error("empty");
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      return JSON.parse(trimmed) as unknown;
    } catch {
      // Fall through to YAML for lenient files.
    }
  }
  return loadYaml(trimmed, { schema: CORE_SCHEMA });
}

export function parseAgentConfig(text: string): Partial<AgentFormValues> {
  const record = asRecord(parseRaw(text));
  if (!record) {
    throw new Error("Le fichier doit contenir un objet JSON ou YAML.");
  }

  const partial: Partial<AgentFormValues> = {};
  const name = readString(record, "name");
  const slug = readString(record, "slug");
  const shortDescription = readString(record, "short_description", "shortDescription");
  const longDescription = readString(record, "long_description", "longDescription");
  const useCase = readString(record, "use_case", "useCase");
  const configUrl = readString(record, "config_url", "configUrl");
  const version = readString(record, "version");
  const models = readStringList(record, "models");
  const tags = readStringList(record, "tags");
  const tools = readTools(record);

  if (name !== undefined) partial.name = name;
  if (slug !== undefined) partial.slug = slug;
  if (shortDescription !== undefined) partial.shortDescription = shortDescription;
  if (longDescription !== undefined) partial.longDescription = longDescription;
  if (useCase !== undefined) partial.useCase = useCase;
  if (configUrl !== undefined) partial.configUrl = configUrl;
  if (version !== undefined) partial.version = version;
  if (models) partial.models = models;
  if (tags) partial.tags = tags.map((tag) => tag.toLowerCase());
  if (tools?.length) partial.tools = tools;

  if (Object.keys(partial).length === 0) {
    throw new Error("Aucun champ reconnu. Vérifiez les noms de clés.");
  }

  return partial;
}
