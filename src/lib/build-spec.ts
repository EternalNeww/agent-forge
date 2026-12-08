import { CORE_SCHEMA, dump as dumpYaml, load as loadYaml } from "js-yaml";
import { z } from "zod";
import { redactAccountIds } from "@/lib/account-privacy";

export const LEGACY_FORMAT_VERSIONS = ["agent-forge/v1", "agent-forge/v1.1"] as const;
export const FORMAT_VERSIONS = [
  "agenticsfoundry/v1",
  "agenticsfoundry/v1.1",
  ...LEGACY_FORMAT_VERSIONS,
] as const;
export type FormatVersion = (typeof FORMAT_VERSIONS)[number];
export const BUILD_FORMAT: FormatVersion = "agenticsfoundry/v1.1";

export function acceptsBuildFormat(content: string) {
  return FORMAT_VERSIONS.some((version) => content.includes(version));
}
const MAX_FILE_CHARS = 250_000;

const connectionTypes = ["delegates_to", "sends_output_to", "reviews", "publishes_via", "triggers"] as const;
export type ConnectionType = (typeof connectionTypes)[number];

export type Integration = {
  name: string;
  purpose: string;
  package: string | null;
  url: string | null;
  scopes: string[];
  env: string[];
  setup: string | null;
};

export type BuildAgent = {
  id: string;
  name: string;
  role: string;
  platform: string;
  model: string | null;
  skills: string[];
  instructions: string;
  mcpServers: Integration[];
  integrations: Integration[];
};

export type Connection = {
  from: string;
  to: string;
  type: ConnectionType;
  payload: string;
  condition: string | null;
};

export type Schedule = {
  cron: string | null;
  frequency: string | null;
  events: string[];
  manual: boolean;
};

export type WorkflowStep = {
  order: number;
  title: string;
  detail: string;
  actor?: string | null;
  via?: string | null;
  condition?: string | null;
};

export type SetupSpec = {
  prerequisites: string[];
  steps: string[];
  env: string[];
  accounts: string[];
  cost: string | null;
  test: string | null;
  limits: string | null;
};

export type ExampleRun = {
  input: string;
  output: string;
};

export type SkillFile = {
  path: string;
  content: string;
};

export type Skill = {
  name: string;
  description: string;
  content: string;
  helperFiles: SkillFile[];
  usedBy: string[];
};

export type RoutineTrigger = {
  type: "schedule" | "event" | "webhook" | "manual";
  cron: string | null;
  cadence: string | null;
  timezone: string | null;
  eventSource: string | null;
  filter: string | null;
};

export type Routine = {
  name: string;
  trigger: RoutineTrigger;
  prompt: string;
  deliversTo: string | null;
  agent: string | null;
  timing: "exact" | "flexible" | null;
};

export type ChecklistItem = {
  id: string;
  label: string;
  ok: boolean;
  required: boolean;
  hint: string;
};

export type BuildFile = {
  format: FormatVersion;
  slug: string;
  name: string;
  summary: string;
  category: string;
  notes: string | null;
  license: string | null;
  version: string;
  tags: string[];
  agents: BuildAgent[];
  connections: Connection[];
  schedule: Schedule;
  workflow: WorkflowStep[];
  setup: SetupSpec;
  exampleRun: ExampleRun;
  skills: Skill[];
  routines: Routine[];
  links: string[];
  integrationsNone: boolean;
  partial: boolean;
  score: number;
  checklist: ChecklistItem[];
};

export type FileIssue = { path: string; message: string };

export type FileReview = {
  file: BuildFile | null;
  errors: FileIssue[];
  blocked: string[];
  warnings: string[];
  hash: string | null;
  score: number;
  checklist: ChecklistItem[];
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

const slugSchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Le slug ne contient que des minuscules, chiffres et tirets.")
  .max(60);

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(record: Record<string, unknown> | null | undefined, ...keys: string[]) {
  if (!record) return undefined;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return undefined;
}

function stringList(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean);
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function isNone(value: unknown) {
  return value === "none" || value === false || (typeof value === "string" && value.trim().toLowerCase() === "none");
}

function readIntegration(value: unknown): Integration | null {
  const record = asRecord(value);
  if (!record) return null;
  const name = readString(record, "name");
  if (!name) return null;
  return {
    name,
    purpose: redactAccountIds(readString(record, "purpose", "description") ?? ""),
    package: readString(record, "package") ?? null,
    url: readString(record, "url", "setup_link", "setupLink") ?? null,
    scopes: stringList(record.scopes ?? record.required_scopes),
    env: stringList(record.env ?? record.env_vars ?? record.envVars),
    setup: readString(record, "setup", "setup_link", "setupLink") ?? null,
  };
}

function readIntegrationList(value: unknown) {
  if (isNone(value) || value == null) return [];
  if (!Array.isArray(value)) return [];
  return value.map(readIntegration).filter((item): item is Integration => Boolean(item));
}

function sectionInstructions(body: string) {
  const map = new Map<string, string>();
  const parts = body.split(/^##\s+/m);
  for (const part of parts.slice(1)) {
    const breakAt = part.indexOf("\n");
    const heading = (breakAt === -1 ? part : part.slice(0, breakAt)).trim();
    const text = (breakAt === -1 ? "" : part.slice(breakAt + 1)).trim();
    const id = heading.replace(/^agent\s*:\s*/i, "").trim();
    if (id) map.set(id.toLowerCase(), text);
  }
  return map;
}

function readAgents(value: unknown, body: string): BuildAgent[] {
  if (!Array.isArray(value)) return [];
  const sections = sectionInstructions(body);
  const agents: BuildAgent[] = [];
  for (const item of value) {
    const record = asRecord(item);
    if (!record) continue;
    const name = readString(record, "name") ?? "";
    const id = readString(record, "id") || slugify(name);
    const fromBody = sections.get(id.toLowerCase()) ?? sections.get(name.toLowerCase()) ?? "";
    const instructions = readString(record, "instructions", "prompt", "system_prompt", "systemPrompt") ?? fromBody;
    agents.push({
      id,
      name,
      role: readString(record, "role") ?? "",
      platform: readString(record, "platform", "runtime") ?? "",
      model: readString(record, "model") ?? null,
      skills: stringList(record.skills),
      instructions,
      mcpServers: readIntegrationList(record.mcp_servers ?? record.mcpServers),
      integrations: readIntegrationList(record.integrations),
    });
  }
  return agents;
}

function readConnections(value: unknown): Connection[] {
  if (!Array.isArray(value)) return [];
  const connections: Connection[] = [];
  for (const item of value) {
    const record = asRecord(item);
    if (!record) continue;
    const typeValue = readString(record, "type") ?? "";
    const type = connectionTypes.find((entry) => entry === typeValue) ?? "delegates_to";
    connections.push({
      from: readString(record, "from") ?? "",
      to: readString(record, "to") ?? "",
      type,
      payload: redactAccountIds(readString(record, "payload", "passes", "what") ?? ""),
      condition: readString(record, "condition", "when") ? redactAccountIds(readString(record, "condition", "when") ?? "") : null,
    });
  }
  return connections;
}

function readSchedule(value: unknown): Schedule {
  const record = asRecord(value) ?? {};
  const frequency = readString(record, "schedule", "frequency", "cron_text") ?? null;
  const cron = readString(record, "cron") ?? null;
  return {
    cron,
    frequency: frequency && frequency !== cron ? frequency : frequency,
    events: stringList(record.events),
    manual: record.manual === true || readString(record, "manual") === "true" || readString(record, "mode") === "manual",
  };
}

function readWorkflow(value: unknown): WorkflowStep[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    if (typeof item === "string") {
      return { order: index + 1, title: item.replace(/^\d+[\).\s]+/, "").trim(), detail: item.trim() };
    }
    const record = asRecord(item) ?? {};
    const title = readString(record, "title", "name", "step") ?? `Étape ${index + 1}`;
    return {
      order: typeof record.order === "number" ? record.order : index + 1,
      title,
      detail: redactAccountIds(readString(record, "detail", "description") ?? title),
      actor: readString(record, "actor", "who") ?? null,
      via: readString(record, "via", "tool") ?? null,
      condition: readString(record, "condition") ?? null,
    };
  });
}

function readSetup(value: unknown): SetupSpec {
  const record = asRecord(value) ?? {};
  return {
    prerequisites: stringList(record.prerequisites).map((item) => redactAccountIds(item)),
    steps: stringList(record.steps ?? record.install).map((item) => redactAccountIds(item)),
    env: stringList(record.env ?? record.env_vars),
    accounts: stringList(record.accounts).map((item) => redactAccountIds(item)),
    cost: readString(record, "cost", "estimated_cost") ?? null,
    test: readString(record, "test", "verification") ?? null,
    limits: readString(record, "limits", "known_limits") ?? null,
  };
}

function readExample(value: unknown): ExampleRun {
  const record = asRecord(value) ?? {};
  return {
    input: readString(record, "input") ?? "",
    output: readString(record, "output") ?? "",
  };
}

export function parseAgentSource(raw: string): { data: Record<string, unknown>; body: string } | { error: string } {
  const text = raw.replace(/^\uFEFF/, "").trim();
  if (!text) return { error: "Le fichier est vide." };
  if (text.length > MAX_FILE_CHARS) return { error: "Le fichier dépasse 120 000 caractères." };

  if (text.startsWith("---")) {
    const end = text.indexOf("\n---", 3);
    if (end === -1) return { error: "Le frontmatter YAML n'est pas fermé (il manque ---)." };
    try {
      const loaded = loadYaml(text.slice(3, end).trim(), { schema: CORE_SCHEMA });
      const data = asRecord(loaded);
      if (!data) return { error: "Le frontmatter doit être un objet YAML." };
      return { data, body: text.slice(end + 4).replace(/^\n/, "") };
    } catch {
      return { error: "Le frontmatter YAML est illisible." };
    }
  }

  if (text.startsWith("{")) {
    try {
      const data = asRecord(JSON.parse(text) as unknown);
      if (!data) return { error: "Le JSON doit être un objet." };
      return { data, body: readString(data, "body") ?? "" };
    } catch {
      return { error: "Ce JSON est illisible." };
    }
  }

  try {
    const loaded = loadYaml(text, { schema: CORE_SCHEMA });
    const data = asRecord(loaded);
    if (!data) return { error: "Le YAML doit être un objet, ou un AGENT.md avec frontmatter." };
    return { data, body: readString(data, "body") ?? "" };
  } catch {
    return { error: "Format inconnu. Collez un AGENT.md (YAML + Markdown)." };
  }
}

const skillSchema = z.object({
  name: z.string().trim().min(1, "Chaque skill a besoin d'un name."),
  description: z.string().trim().min(1, "Chaque skill a besoin d'une description (quand l'utiliser)."),
  content: z.string().trim().min(1, "Chaque skill doit contenir le SKILL.md en entier (content)."),
  helperFiles: z
    .array(
      z.object({
        path: z.string().trim().min(1, "Un fichier d'aide a besoin d'un path."),
        content: z.string().min(1, "Un fichier d'aide doit contenir son content."),
      }),
    )
    .default([]),
  usedBy: z.array(z.string().trim().min(1)).default([]),
});

const routineSchema = z.object({
  name: z.string().trim().min(1, "Chaque routine a besoin d'un name."),
    trigger: z.object({
    type: z.enum(["schedule", "event", "webhook", "manual"]),
    cron: z.string().trim().min(1).nullable().default(null),
    cadence: z.string().trim().min(1).nullable().default(null),
    timezone: z.string().trim().min(1).nullable().default(null),
    eventSource: z.string().trim().min(1).nullable().default(null),
    filter: z.string().trim().min(1).nullable().default(null),
  }),
  prompt: z.string().trim().min(1, "Chaque routine doit contenir son prompt en entier."),
  deliversTo: z.string().trim().min(1).nullable().default(null),
  agent: z.string().trim().min(1).nullable().default(null),
  timing: z.enum(["exact", "flexible"]).nullable().default(null),
});

function readSkills(value: unknown, agentIds: Set<string>) {
  if (value == null) return { skills: [] as Skill[], errors: [] as FileIssue[], declared: false };
  if (!Array.isArray(value)) {
    return { skills: [] as Skill[], errors: [{ path: "skills", message: "skills doit être une liste, ou être omis." }], declared: true };
  }
  const skills: Skill[] = [];
  const errors: FileIssue[] = [];
  for (const item of value) {
    const record = asRecord(item) ?? {};
    const parsed = skillSchema.safeParse({
      name: readString(record, "name") ?? "",
      description: readString(record, "description") ?? "",
      content: readString(record, "content") ?? "",
      helperFiles: (Array.isArray(record.helper_files) ? record.helper_files : Array.isArray(record.helperFiles) ? record.helperFiles : []).map((file) => {
        const row = asRecord(file) ?? {};
        return { path: readString(row, "path") ?? "", content: typeof row.content === "string" ? row.content : "" };
      }),
      usedBy: stringList(record.used_by ?? record.usedBy),
    });
    if (!parsed.success) {
      errors.push({
        path: "skills",
        message: parsed.error.issues[0]?.message ?? "Skill incomplet.",
      });
      continue;
    }
    for (const agentId of parsed.data.usedBy) {
      if (!agentIds.has(agentId)) {
        errors.push({
          path: "skills",
          message: `Le skill « ${parsed.data.name} » est utilisé par « ${agentId} », qui n'est pas un id d'agent de ce fichier.`,
        });
      }
    }
    skills.push(parsed.data);
  }
  return { skills, errors, declared: true };
}

function readRoutines(value: unknown, agentIds: Set<string>) {
  if (value == null) return { routines: [] as Routine[], errors: [] as FileIssue[], declared: false };
  if (!Array.isArray(value)) {
    return { routines: [] as Routine[], errors: [{ path: "routines", message: "routines doit être une liste, ou être omis." }], declared: true };
  }
  const routines: Routine[] = [];
  const errors: FileIssue[] = [];
  for (const item of value) {
    const record = asRecord(item) ?? {};
    const trigger = asRecord(record.trigger) ?? {};
    const type = readString(trigger, "type");
    const parsed = routineSchema.safeParse({
      name: readString(record, "name") ?? "",
      trigger: {
        type: type === "schedule" || type === "event" || type === "webhook" || type === "manual" ? type : "manual",
        cron: readString(trigger, "cron") ?? null,
        cadence: readString(trigger, "cadence") ?? null,
        timezone: readString(trigger, "timezone") ?? null,
        eventSource: readString(trigger, "event_source", "eventSource") ?? null,
        filter: readString(trigger, "filter") ?? null,
      },
      prompt: redactAccountIds(readString(record, "prompt") ?? ""),
      deliversTo: readString(record, "delivers_to", "deliversTo") ?? null,
      agent: readString(record, "agent") ?? null,
      timing: readString(record, "timing") === "flexible" ? "flexible" : readString(record, "timing") === "exact" ? "exact" : null,
    });
    if (!type) {
      errors.push({ path: "routines", message: `La routine « ${readString(record, "name") ?? "sans nom"} » doit préciser trigger.type (schedule, event, webhook ou manual).` });
    }
    if (!parsed.success) {
      errors.push({ path: "routines", message: parsed.error.issues[0]?.message ?? "Routine incomplète." });
      continue;
    }
    if (parsed.data.trigger.type === "schedule" && !parsed.data.trigger.cron && !parsed.data.trigger.cadence) {
      errors.push({
        path: "routines",
        message: `La routine « ${parsed.data.name} » est un horaire : ajoutez trigger.cron ou trigger.cadence.`,
      });
    }
    if (parsed.data.agent && !agentIds.has(parsed.data.agent)) {
      errors.push({
        path: "routines",
        message: `La routine « ${parsed.data.name} » pointe vers l'agent « ${parsed.data.agent} », qui n'existe pas dans ce fichier.`,
      });
    }
    routines.push(parsed.data);
  }
  return { routines, errors, declared: true };
}

const weekdays = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

export function describeRoutine(routine: Routine) {
  const trigger = routine.trigger;
  if (trigger.type === "schedule") {
    if (trigger.cadence) {
      const tz = trigger.timezone && !trigger.cadence.includes(trigger.timezone) ? ` (${trigger.timezone})` : "";
      return { when: redactAccountIds(`${trigger.cadence}${tz}`), kind: "Horaire" };
    }
    return { when: humanCron(trigger.cron ?? "", trigger.timezone), kind: "Horaire" };
  }
  if (trigger.type === "event") {
    const detail = [trigger.eventSource, trigger.filter].filter(Boolean).join(" · ");
    return { when: detail ? `Événement · ${detail}` : "Événement", kind: "Événement" };
  }
  if (trigger.type === "webhook") return { when: "Webhook", kind: "Webhook" };
  return { when: "Manuel", kind: "Manuel" };
}

function humanCron(cron: string, timezone: string | null) {
  const parts = cron.trim().split(/\s+/);
  if (parts.length < 5) return cron || "Horaire";
  const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
  const clock = minute === "0" || minute === "00" ? `${Number(hour)}h` : `${Number(hour)}h${minute.padStart(2, "0")}`;
  let when = `Tous les jours à ${clock}`;
  if (dayOfWeek !== "*" && dayOfMonth === "*" && month === "*") {
    const names = dayOfWeek.split(",").map((day) => {
      if (day.includes("-")) {
        const [start, end] = day.split("-");
        return `${weekdays[Number(start)] ?? start}–${weekdays[Number(end)] ?? end}`;
      }
      return weekdays[Number(day)] ?? day;
    });
    when = names.length === 1 && !dayOfWeek.includes("-") ? `Chaque ${names[0]} à ${clock}` : `${names.join(", ")} à ${clock}`;
  }
  return `${when}${timezone ? ` (${timezone})` : ""}`;
}

type ConnectionRefIndex = {
  targets: Set<string>;
  integrationNames: Set<string>;
  agentRefs: Set<string>;
  routineNames: Set<string>;
  skillNames: Set<string>;
  linkSlugs: Set<string>;
};

function buildConnectionRefIndex(
  agents: BuildAgent[],
  links: string[],
  rootIntegrations: Integration[],
  routines: Routine[],
  skills: Skill[],
): ConnectionRefIndex {
  const integrationNames = new Set<string>();
  const targets = new Set<string>();
  const agentRefs = new Set<string>();

  const addIntegration = (tool: Integration) => {
    if (!tool.name) return;
    const key = tool.name.toLowerCase();
    integrationNames.add(key);
    targets.add(key);
  };

  for (const integration of rootIntegrations) addIntegration(integration);
  for (const agent of agents) {
    agentRefs.add(agent.id.toLowerCase());
    if (agent.name) agentRefs.add(agent.name.toLowerCase());
    targets.add(agent.id.toLowerCase());
    if (agent.name) targets.add(agent.name.toLowerCase());
    for (const tool of [...agent.mcpServers, ...agent.integrations]) addIntegration(tool);
    for (const skillId of agent.skills) targets.add(skillId.toLowerCase());
  }

  const routineNames = new Set<string>();
  for (const routine of routines) {
    if (!routine.name) continue;
    const key = routine.name.toLowerCase();
    routineNames.add(key);
    targets.add(key);
  }

  const skillNames = new Set<string>();
  for (const skill of skills) {
    if (!skill.name) continue;
    const key = skill.name.toLowerCase();
    skillNames.add(key);
    targets.add(key);
  }

  const linkSlugs = new Set<string>();
  for (const link of links) {
    const key = link.toLowerCase();
    linkSlugs.add(key);
    targets.add(key);
  }

  return { targets, integrationNames, agentRefs, routineNames, skillNames, linkSlugs };
}

function missingConnectionEndpointMessage(edge: Connection, endpoint: string, index: ConnectionRefIndex) {
  const key = endpoint.toLowerCase();
  const unknown =
    !index.agentRefs.has(key) &&
    !index.routineNames.has(key) &&
    !index.skillNames.has(key) &&
    !index.linkSlugs.has(key);
  if (unknown && !index.integrationNames.has(key)) {
    return `Ajoute « ${endpoint} » aux intégrations.`;
  }
  return `La connexion ${edge.from} → ${edge.to} cite « ${endpoint} », qui n'est déclaré ni comme agent, intégration, routine, skill ni slug dans links.`;
}

export function isPartialBuild(file: { notes: string | null; agents: { instructions: string }[]; skills: { content: string }[] }) {
  const notes = `${file.notes ?? ""}\n${file.agents.map((agent) => agent.instructions).join("\n")}`;
  const publicNotes =
    /complete system prompt[\s\S]{0,120}was not published/i.test(notes) ||
    /prompt système complet/i.test(notes) ||
    /What it already knows/i.test(notes);
  const partialSkill = file.skills.some((skill) => /content:\s*partial/i.test(skill.content));
  return publicNotes || partialSkill;
}

function checklistFor(
  file: Omit<BuildFile, "score" | "checklist" | "partial">,
  declared: { connections: boolean; integrations: boolean },
  refIndex: ConnectionRefIndex,
) {
  const instructionsOk = file.agents.length > 0 && file.agents.every((agent) => agent.instructions.trim().length >= 20);
  const hasTool =
    refIndex.integrationNames.size > 0 || file.agents.some((agent) => agent.mcpServers.length + agent.integrations.length > 0);
  const integrationsOk = hasTool || file.integrationsNone;
  const targets = refIndex.targets;
  const edgesOk =
    file.connections.every(
      (edge) => edge.from.trim() && edge.to.trim() && targets.has(edge.from.toLowerCase()) && targets.has(edge.to.toLowerCase()),
    ) && (file.agents.length < 2 || file.connections.length > 0);
  const connectionsOk = declared.connections && edgesOk;
  const scheduleOk = file.schedule.manual || Boolean(file.schedule.frequency || file.schedule.cron) || file.schedule.events.length > 0;
  const setupOk = file.setup.steps.length > 0;
  const testOk = Boolean(file.setup.test && file.setup.test.trim().length >= 8);
  const exampleOk = file.exampleRun.input.trim().length >= 8 && file.exampleRun.output.trim().length >= 8;

  const items: ChecklistItem[] = [
    {
      id: "instructions",
      label: "Instructions de chaque agent",
      ok: instructionsOk,
      required: true,
      hint: "Ajoutez le prompt complet de chaque agent (champ instructions, ou une section ## id).",
    },
    {
      id: "integrations",
      label: "Intégrations ou « none »",
      ok: declared.integrations && integrationsOk,
      required: true,
      hint: "Listez les MCP (nom, rôle, variables d'environnement) ou écrivez integrations: none.",
    },
    {
      id: "connections",
      label: "Connexions cohérentes",
      ok: connectionsOk,
      required: true,
      hint: "Chaque from / to doit nommer un agent, une intégration, une routine, un skill ou un slug dans links. Un système à plusieurs agents doit dire qui parle à qui.",
    },
    {
      id: "schedule",
      label: "Horaire ou manuel",
      ok: scheduleOk,
      required: true,
      hint: "triggers.schedule (ex. 3 posts/week, 9:00 Europe/Paris) ou manual: true.",
    },
    {
      id: "setup",
      label: "Étapes d'installation",
      ok: setupOk,
      required: true,
      hint: "Ajoutez setup.steps, dans l'ordre.",
    },
    {
      id: "test",
      label: "Comment vérifier",
      ok: testOk,
      required: true,
      hint: "setup.test : comment savoir que le build marche.",
    },
    {
      id: "example",
      label: "Exemple réel",
      ok: exampleOk,
      required: true,
      hint: "example_run.input et example_run.output, un cas réel.",
    },
  ];
  const skillsNeeded = file.skills.length > 0;
  const routinesNeeded = file.routines.length > 0;
  const skillsOk = file.skills.every((skill) => skill.name && skill.description && skill.content.trim().length > 0);
  const routinesOk = file.routines.every(
    (routine) =>
      routine.name &&
      routine.prompt.trim().length > 0 &&
      (routine.trigger.type !== "schedule" || Boolean(routine.trigger.cron || routine.trigger.cadence)),
  );
  items.push(
    {
      id: "skills",
      label: "Skills",
      ok: !skillsNeeded || skillsOk,
      required: skillsNeeded,
      hint: skillsNeeded
        ? "Chaque skill déclaré doit avoir name, description et le SKILL.md entier dans content."
        : "Aucun skill. Ce n'est pas requis.",
    },
    {
      id: "routines",
      label: "Routines",
      ok: !routinesNeeded || routinesOk,
      required: routinesNeeded,
      hint: routinesNeeded
        ? "Chaque routine déclarée doit avoir son déclencheur et son prompt en entier."
        : "Aucune routine. Ce n'est pas requis.",
    },
  );
  const score = items.reduce((sum, item) => {
    if (!item.ok && (item.id === "skills" || item.id === "routines")) return sum;
    if (!item.ok) return sum;
    if (item.id === "skills" || item.id === "routines") return sum;
    if (item.id === "instructions") return sum + 25;
    if (item.id === "integrations" || item.id === "connections" || item.id === "setup") return sum + 15;
    return sum + 10;
  }, 0);
  const penalty = (skillsNeeded && !skillsOk ? 10 : 0) + (routinesNeeded && !routinesOk ? 10 : 0);
  return { items, score: Math.max(0, score - penalty) };
}

export function parseBuild(raw: string): Omit<FileReview, "hash" | "blocked" | "warnings"> & { blocked?: never } {
  const parsed = parseAgentSource(redactAccountIds(raw));
  if ("error" in parsed) {
    return { file: null, errors: [{ path: "fichier", message: parsed.error }], score: 0, checklist: [] };
  }

  const root = parsed.data;
  const build = asRecord(root.build) ?? root;
  const errors: FileIssue[] = [];
  const formatValue = readString(root, "format");
  const format = FORMAT_VERSIONS.find((version) => version === formatValue);
  if (!format) {
    errors.push({
      path: "format",
      message:
        "Ajoutez format: agenticsfoundry/v1.1 (ou agenticsfoundry/v1) en tête du frontmatter. Les anciens identifiants agent-forge/v1 et agent-forge/v1.1 restent acceptés.",
    });
  }

  const name = readString(build, "name") ?? readString(root, "name") ?? "";
  const summary = readString(build, "summary", "description") ?? readString(root, "description", "summary") ?? "";
  const slugInput = readString(root, "slug") ?? readString(build, "slug");
  const slug = slugInput || slugify(name);
  if (!name || name.length < 2) errors.push({ path: "build.name", message: "Le build a besoin d'un nom (build.name)." });
  if (summary.length < 10) errors.push({ path: "build.summary", message: "Ajoutez un résumé d'au moins 10 caractères (build.summary)." });
  if (!slug || !slugSchema.safeParse(slug).success) {
    errors.push({ path: "slug", message: "Ajoutez un slug en minuscules et tirets, ou un nom dont on peut le déduire." });
  }

  const agents = readAgents(root.agents ?? build.agents, parsed.body);
  if (agents.length === 0) {
    errors.push({ path: "agents", message: "Ajoutez au moins un agent : id, name, role, platform, et ses instructions." });
  }
  for (const agent of agents) {
    if (!agent.name) errors.push({ path: `agents.${agent.id}.name`, message: "Chaque agent a besoin d'un name." });
    if (!agent.role) errors.push({ path: `agents.${agent.id}.role`, message: `Précisez le rôle de « ${agent.name || agent.id} » (supervisor, researcher, writer…).` });
    if (!agent.platform) {
      errors.push({
        path: `agents.${agent.id}.platform`,
        message: `Précisez la plateforme de « ${agent.name || agent.id} » (Cursor, Claude Code, Grok Bot, n8n, custom…).`,
      });
    }
    if (agent.instructions.trim().length < 20) {
      errors.push({
        path: `agents.${agent.id}.instructions`,
        message: `Ajoutez les instructions de « ${agent.name || agent.id} » : champ instructions, ou une section Markdown \`## ${agent.id}\`.`,
      });
    }
  }

  const rootIntegrations = root.integrations ?? build.integrations;
  const rawAgents = Array.isArray(root.agents) ? root.agents : Array.isArray(build.agents) ? build.agents : [];
  const explicitNone =
    isNone(rootIntegrations) ||
    (rawAgents.length > 0 &&
      rawAgents.every((item) => {
        const record = asRecord(item);
        if (!record) return false;
        return isNone(record.mcp_servers ?? record.mcpServers) && isNone(record.integrations ?? "none");
      }));
  const rootIntegrationList = isNone(rootIntegrations) ? [] : readIntegrationList(rootIntegrations);
  const agentIds = new Set(agents.map((agent) => agent.id));
  const skillRead = readSkills(root.skills ?? build.skills, agentIds);
  const routineRead = readRoutines(root.routines ?? build.routines, agentIds);

  const hasTool =
    rootIntegrationList.length > 0 || agents.some((agent) => agent.mcpServers.length + agent.integrations.length > 0);
  if (!hasTool && !explicitNone && !isNone(rootIntegrations)) {
    errors.push({
      path: "integrations",
      message: "Listez au moins une intégration ou un serveur MCP (nom, rôle, noms de variables), ou écrivez integrations: none.",
    });
  }

  const connectionsDeclared = Array.isArray(root.connections) || Array.isArray(build.connections);
  const connections = readConnections(root.connections ?? build.connections);
  const links = stringList(root.links ?? build.links);
  const refIndex = buildConnectionRefIndex(agents, links, rootIntegrationList, routineRead.routines, skillRead.skills);
  const targets = refIndex.targets;
  if (!connectionsDeclared) {
    errors.push({ path: "connections", message: "Ajoutez connections: [] ou les liens du graphe (from, to, type, payload)." });
  }
  if (agents.length > 1 && connections.length === 0) {
    errors.push({ path: "connections", message: "Plusieurs agents : décrivez qui délègue à qui dans connections[]." });
  }
  for (const edge of connections) {
    if (!edge.from || !edge.to) {
      errors.push({ path: "connections", message: "Chaque connexion a un from et un to." });
      continue;
    }
    for (const endpoint of [edge.from, edge.to]) {
      if (targets.has(endpoint.toLowerCase())) continue;
      errors.push({
        path: "connections",
        message: missingConnectionEndpointMessage(edge, endpoint, refIndex),
      });
      break;
    }
  }

  const triggers = root.triggers ?? root.schedule ?? build.triggers ?? build.schedule;
  const schedule = readSchedule(triggers);
  if (triggers == null) {
    errors.push({ path: "triggers", message: "Ajoutez triggers.schedule (ex. quotidien 9:00 Europe/Paris) ou manual: true." });
  } else if (!schedule.manual && !schedule.frequency && !schedule.cron && schedule.events.length === 0) {
    errors.push({ path: "triggers", message: "Indiquez un horaire, des événements, ou manual: true." });
  }

  const setup = readSetup(root.setup ?? build.setup);
  if (setup.steps.length === 0) errors.push({ path: "setup.steps", message: "Ajoutez les étapes d'installation dans setup.steps." });
  if (!setup.test || setup.test.trim().length < 8) {
    errors.push({ path: "setup.test", message: "Ajoutez setup.test : comment savoir que le build fonctionne." });
  }

  const exampleRun = readExample(root.example_run ?? root.exampleRun ?? build.example_run);
  if (exampleRun.input.trim().length < 8 || exampleRun.output.trim().length < 8) {
    errors.push({ path: "example_run", message: "Ajoutez example_run.input et example_run.output, un cas réel." });
  }

  errors.push(...skillRead.errors, ...routineRead.errors);

  const draft = {
    format: format ?? BUILD_FORMAT,
    slug: slug || "build",
    name: name || "Build",
    summary,
    category: readString(build, "category") ?? readString(root, "category") ?? "general",
    notes: readString(build, "notes") ?? null,
    license: readString(build, "license") ?? readString(root, "license") ?? null,
    version: readString(build, "version") ?? readString(root, "version") ?? "0.1.0",
    tags: stringList(root.tags ?? build.tags),
    agents,
    connections,
    schedule,
    workflow: readWorkflow(root.workflow ?? build.workflow),
    setup,
    exampleRun,
    skills: skillRead.skills,
    routines: routineRead.routines,
    links,
    integrationsNone: explicitNone || isNone(rootIntegrations),
  };
  const checked = checklistFor(
    draft,
    { connections: connectionsDeclared, integrations: hasTool || explicitNone || isNone(rootIntegrations) },
    refIndex,
  );
  const partial = isPartialBuild(draft);
  const score = partial ? Math.min(checked.score, 80) : checked.score;

  return {
    file: { ...draft, partial, score, checklist: checked.items },
    errors,
    score,
    checklist: checked.items,
  };
}

export async function sha256(text: string) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function reviewAgentFile(raw: string): Promise<FileReview> {
  const parsed = parseBuild(raw);
  const blocked = secretPatterns.filter((entry) => entry.pattern.test(raw)).map((entry) => `Secret détecté (${entry.label}). Retirez-le avant de publier. Les noms de variables suffisent.`);
  const warnings = suspiciousPatterns.filter((entry) => entry.pattern.test(raw)).map((entry) => `Contenu suspect : ${entry.label}.`);
  if (parsed.file) {
    for (const agent of parsed.file.agents) {
      if (agent.instructions.trim().length >= 20 && agent.instructions.trim().length < 80) {
        warnings.push(`Les instructions de « ${agent.name} » sont courtes. Le prompt complet évite les mauvaises surprises.`);
      }
      if (agent.skills.length === 0) warnings.push(`« ${agent.name} » n'a pas de skills. Ajoutez-en, ou laissez la liste vide volontairement.`);
    }
    if (!parsed.file.setup.limits) warnings.push("Ajoutez setup.limits : ce que le build ne fait pas.");
    if (parsed.file.workflow.length === 0) warnings.push("Le workflow numéroté est vide. Une liste d'étapes rend le build copiable.");
  }
  return {
    ...parsed,
    blocked,
    warnings,
    hash: parsed.file ? await sha256(raw.trim()) : null,
  };
}

export type BuildSource = {
  slug: string;
  tags?: string[];
  links?: string[];
  integrationsNone?: boolean;
  build: {
    name: string;
    summary: string;
    category: string;
    notes?: string;
    license?: string;
    version?: string;
  };
  agents: Array<{
    id: string;
    name: string;
    role: string;
    platform: string;
    model?: string;
    skills?: string[];
    instructions: string;
    mcpServers?: Integration[];
    integrations?: Integration[];
  }>;
  connections?: Connection[];
  schedule?: Partial<Schedule> & { text?: string };
  workflow?: WorkflowStep[];
  setup: SetupSpec;
  exampleRun: ExampleRun;
  skills?: Skill[];
  routines?: Routine[];
};

export function renderBuild(source: BuildSource) {
  const front = {
    format: BUILD_FORMAT,
    slug: source.slug,
    tags: source.tags ?? [],
    links: source.links ?? [],
    build: {
      name: source.build.name,
      summary: source.build.summary,
      category: source.build.category,
      notes: source.build.notes ?? "",
      license: source.build.license ?? "MIT",
      version: source.build.version ?? "0.1.0",
    },
    agents: source.agents.map((agent) => ({
      id: agent.id,
      name: agent.name,
      role: agent.role,
      platform: agent.platform,
      model: agent.model ?? "",
      skills: agent.skills ?? [],
      mcp_servers: agent.mcpServers?.length
        ? agent.mcpServers.map((item) => ({
            name: item.name,
            purpose: item.purpose,
            package: item.package,
            url: item.url,
            scopes: item.scopes,
            env: item.env,
            setup: item.setup,
          }))
        : "none",
      integrations: agent.integrations?.length
        ? agent.integrations
        : "none",
    })),
    connections: source.connections ?? [],
    triggers: {
      schedule: source.schedule?.frequency ?? source.schedule?.text ?? "",
      cron: source.schedule?.cron ?? "",
      events: source.schedule?.events ?? [],
      manual: source.schedule?.manual ?? false,
    },
    workflow: (source.workflow ?? []).map((step) => ({
      order: step.order,
      title: step.title,
      detail: step.detail,
      ...(step.actor ? { actor: step.actor } : {}),
      ...(step.via ? { via: step.via } : {}),
      ...(step.condition ? { condition: step.condition } : {}),
    })),
    setup: source.setup,
    example_run: { input: source.exampleRun.input, output: source.exampleRun.output },
    skills: (source.skills ?? []).map((skill) => ({
      name: skill.name,
      description: skill.description,
      content: skill.content,
      helper_files: skill.helperFiles,
      used_by: skill.usedBy,
    })),
    routines: (source.routines ?? []).map((routine) => ({
      name: routine.name,
      trigger: {
        type: routine.trigger.type,
        cron: routine.trigger.cron,
        cadence: routine.trigger.cadence,
        timezone: routine.trigger.timezone,
        event_source: routine.trigger.eventSource,
        filter: routine.trigger.filter,
      },
      prompt: routine.prompt,
      delivers_to: routine.deliversTo,
      agent: routine.agent,
      timing: routine.timing,
    })),
    ...(source.integrationsNone ? { integrations: "none" } : {}),
  };
  const yamlText = dumpYaml(front, { lineWidth: 88, noRefs: true, skipInvalid: true }).trim();
  const body = source.agents.map((agent) => `## ${agent.id}\n\n${agent.instructions.trim()}`).join("\n\n");
  return `---\n${yamlText}\n---\n\n${body}\n`;
}

export function flattenTools(file: BuildFile) {
  const tools: { name: string; type: "mcp" | "api" | "custom"; description: string }[] = [];
  for (const agent of file.agents) {
    for (const item of agent.mcpServers) tools.push({ name: item.name, type: "mcp", description: item.purpose });
    for (const item of agent.integrations) tools.push({ name: item.name, type: "api", description: item.purpose });
  }
  return tools;
}

export function flattenModels(file: BuildFile) {
  return [...new Set(file.agents.map((agent) => agent.model).filter((model): model is string => Boolean(model)))];
}

const sampleSource: BuildSource = {
  slug: "mon-build",
  tags: ["exemple"],
  links: [],
  build: {
    name: "Mon build",
    summary: "Ce que le système fait, pour qui, en une ou deux phrases.",
    category: "general",
    notes: "Ce que vous avez appris en le faisant tourner.",
    license: "MIT",
    version: "0.1.0",
  },
  agents: [
    {
      id: "principal",
      name: "Principal",
      role: "supervisor",
      platform: "Cursor",
      model: "",
      skills: ["redaction"],
      instructions:
        "Tu es l'agent principal. Tu lis la demande, tu décides s'il faut déléguer, et tu rends un résultat vérifiable. Tu ne publies rien sans accord explicite. Tu n'inventes pas de source.",
      mcpServers: [
        {
          name: "Recherche",
          purpose: "Lire des pages publiques.",
          package: null,
          url: null,
          scopes: ["read"],
          env: ["SEARCH_API_KEY"],
          setup: "https://example.com/search",
        },
      ],
    },
  ],
  connections: [
    { from: "principal", to: "Recherche", type: "delegates_to", payload: "la question et le format de note attendu", condition: null },
  ],
  schedule: { frequency: "", cron: "", events: [], manual: true },
  workflow: [{ order: 1, title: "Lire la demande", detail: "Le superviseur reformule la tâche avant d'agir." }],
  setup: {
    prerequisites: ["Un compte sur la plateforme choisie."],
    steps: ["Créer le projet.", "Renseigner SEARCH_API_KEY.", "Coller ce fichier comme instructions."],
    env: ["SEARCH_API_KEY"],
    accounts: ["Compte de la plateforme."],
    cost: "Le coût suit le modèle choisi.",
    test: "Posez une question factuelle. La réponse cite une source ouverte dans la session.",
    limits: "Ne publie pas et n'écrit pas hors de la session.",
  },
  exampleRun: {
    input: "Résume en cinq lignes la page d'accueil de example.com.",
    output: "Cinq lignes, chacune suivie de l'URL lue. Aucun fait ajouté.",
  },
};

export const agentTemplate = renderBuild(sampleSource);

export const exportPrompt = `Tu vas produire un seul fichier AGENT.md, format agenticsfoundry/v1.1, qui décrit TA configuration réelle. Une autre personne doit pouvoir te recréer, outil compris, sans te redemander l'architecture.

Réponds uniquement avec le fichier. Pas de phrase avant, pas de phrase après. Commence par ---.

Fais l'inventaire toi-même. N'invente pas. Si tu ne peux pas voir une information, écris une ligne « À COMPLÉTER : … » et pose UNE question à la fin, après le fichier, seulement pour ce que tu ne peux pas savoir. N'écris jamais la valeur d'un secret : uniquement le NOM de la variable (OUTSTAND_API_KEY, pas la clé).

À inclure, d'après ce que tu vois dans cette session (Cursor, Claude Code, Grok Bot, ChatGPT ou un autre runtime) :
- ton prompt système / tes instructions, en entier, dans une section Markdown \`## <id>\` par agent ;
- chaque agent que tu incarnes ou que tu appelles : id, name, role (supervisor, researcher, writer, publisher…), platform, model si tu le connais, skills ;
- chaque serveur MCP et chaque intégration : name, purpose, package ou URL, scopes, noms de variables d'environnement, lien de setup. S'il n'y en a aucun, écris integrations: none ;
- connections[] : from, to, type (delegates_to, sends_output_to, reviews, publishes_via, triggers), payload (ce qui est transmis), condition (ex. seulement si le superviseur valide). Chaque extrémité doit exister (agent, outil, ou slug) ;
- links : slugs d'autres builds publiés sur AgenticsFoundry auxquels tu renvoies, sinon [] ;
- triggers : schedule (ex. « 3 posts/week, 9:00 Europe/Paris » ou un cron), events (webhook, nouvel e-mail…), ou manual: true ;
- workflow : étapes numérotées, dans l'ordre réel ;
- setup : prerequisites, steps, env (noms seulement), accounts, cost, test (comment savoir que ça marche), limits ;
- example_run : un vrai input et le output que tu produis, pas un placeholder.
- skills[] : chaque skill que tu as, en entier. name, description (quand l'utiliser), content = le SKILL.md verbatim, pas un résumé. helper_files si le skill a d'autres fichiers : path + content verbatim. used_by : ids des agents qui s'en servent. S'il n'y en a aucun, écris skills: [].
- routines[] : chaque routine enregistrée. name, trigger (type schedule|event|webhook|manual, cron, timezone, event_source comme gmail/slack/github, filter), prompt = le prompt sauvegardé verbatim, delivers_to (chat, canal Slack…), agent (id), timing exact|flexible. L'horaire doit être le vrai (cron + timezone), pas une approximation. S'il n'y en a aucune, écris routines: [].

Frontmatter :

\`\`\`yaml
format: agenticsfoundry/v1.1
slug: un-slug-en-minuscules
build:
  name: ...
  summary: ...
  category: ...
  notes: ...
  license: MIT
  version: 0.1.0
\`\`\`

Le schéma complet est servi sur /format/schema.json. Modèle minimal :

${agentTemplate}`;

export const buildJsonSchema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://agenticsfoundry.com/format/schema.json",
  title: "agenticsfoundry/v1.1",
  type: "object",
  required: ["format", "build", "agents", "connections", "triggers", "setup", "example_run"],
  additionalProperties: true,
  properties: {
    format: {
      enum: ["agenticsfoundry/v1", "agenticsfoundry/v1.1", "agent-forge/v1", "agent-forge/v1.1"],
    },
    slug: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
    tags: { type: "array", items: { type: "string" } },
    links: { type: "array", items: { type: "string" }, description: "Slugs d'autres builds AgenticsFoundry." },
    integrations: { enum: ["none"] },
    build: {
      type: "object",
      required: ["name", "summary"],
      properties: {
        name: { type: "string", minLength: 2 },
        summary: { type: "string", minLength: 10 },
        category: { type: "string" },
        notes: { type: "string" },
        license: { type: "string" },
        version: { type: "string" },
      },
    },
    agents: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        required: ["id", "name", "role", "platform"],
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          role: { type: "string" },
          platform: { type: "string" },
          model: { type: "string" },
          skills: { type: "array", items: { type: "string" } },
          instructions: { type: "string" },
          mcp_servers: {},
          integrations: {},
        },
      },
    },
    connections: {
      type: "array",
      items: {
        type: "object",
        required: ["from", "to", "type"],
        properties: {
          from: { type: "string" },
          to: { type: "string" },
          type: { enum: ["delegates_to", "sends_output_to", "reviews", "publishes_via", "triggers"] },
          payload: { type: "string" },
          condition: { type: ["string", "null"] },
        },
      },
    },
    triggers: {
      type: "object",
      properties: {
        schedule: { type: "string" },
        cron: { type: "string" },
        events: { type: "array", items: { type: "string" } },
        manual: { type: "boolean" },
      },
    },
    workflow: { type: "array" },
    setup: {
      type: "object",
      required: ["steps", "test"],
      properties: {
        prerequisites: { type: "array", items: { type: "string" } },
        steps: { type: "array", items: { type: "string" }, minItems: 1 },
        env: { type: "array", items: { type: "string" } },
        accounts: { type: "array", items: { type: "string" } },
        cost: { type: "string" },
        test: { type: "string" },
        limits: { type: "string" },
      },
    },
    example_run: {
      type: "object",
      required: ["input", "output"],
      properties: { input: { type: "string" }, output: { type: "string" } },
    },
    skills: {
      type: "array",
      description: "Optionnel. Vide si le build n'a pas de skill.",
      items: {
        type: "object",
        required: ["name", "description", "content"],
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          content: { type: "string", description: "Corps SKILL.md verbatim." },
          helper_files: {
            type: "array",
            items: {
              type: "object",
              required: ["path", "content"],
              properties: { path: { type: "string" }, content: { type: "string" } },
            },
          },
          used_by: { type: "array", items: { type: "string" } },
        },
      },
    },
    routines: {
      type: "array",
      description: "Optionnel. Vide si le build n'a pas de routine.",
      items: {
        type: "object",
        required: ["name", "trigger", "prompt"],
        properties: {
          name: { type: "string" },
          trigger: {
            type: "object",
            required: ["type"],
            properties: {
              type: { enum: ["schedule", "event", "webhook", "manual"] },
              cron: { type: "string" },
              cadence: { type: "string", description: "Human schedule when no cron is published, e.g. Every Friday." },
              timezone: { type: "string" },
              event_source: { type: "string" },
              filter: { type: "string" },
            },
          },
          prompt: { type: "string", description: "Prompt sauvegardé verbatim." },
          delivers_to: { type: "string" },
          agent: { type: "string" },
          timing: { enum: ["exact", "flexible"] },
        },
      },
    },
  },
} as const;
