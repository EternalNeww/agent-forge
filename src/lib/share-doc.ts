import { site } from "@/config/site";
import { redactAccountIds } from "@/lib/account-privacy";
import { BUILD_FORMAT } from "@/lib/build-spec";
import type { Agent } from "@/lib/data/types";

function origin() {
  return site.url.replace(/\/$/, "");
}

export function installUrl(slug: string) {
  return `${origin()}/i/${slug}`;
}

export function installJsonUrl(slug: string) {
  return `${origin()}/i/${slug}.json`;
}

export function publishDocUrl() {
  return `${origin()}/publier.md`;
}

export function installMessage(slug: string) {
  return `Installe cet agent : ${installUrl(slug)}`;
}

export function publishMessage() {
  return `Prépare ma fiche AgenticsFoundry : ${publishDocUrl()}`;
}

export function installDocument(agent: Pick<Agent, "name" | "slug" | "content">) {
  return `You are installing the AgenticsFoundry build ${agent.name} (${agent.slug}).

Follow these steps:
1. Create the agents with these prompts.
2. Install these skills, including helper files.
3. Create these routines with their trigger, cron, timezone and prompt.
4. Connect these MCPs, plugins, connectors and APIs. Use only the environment variable names. Ask the user for the values. Never invent or store a secret.
5. Wire the connections and the workflow.
6. Run the example to verify.

The full AGENT.md (${BUILD_FORMAT}) follows.

${redactAccountIds(agent.content).trim()}
`;
}

export function installJson(agent: Agent) {
  return {
    slug: agent.slug,
    name: agent.name,
    install_url: installUrl(agent.slug),
    json_url: installJsonUrl(agent.slug),
    schema: `${origin()}/format/schema.json`,
    instructions: installDocument({ ...agent, content: "" }).trim(),
    agent_md: redactAccountIds(agent.content),
    build: agent.build,
  };
}

export function publishDocument() {
  const schema = `${origin()}/format/schema.json`;
  const publishPage = `${origin()}/publish`;
  return `You are preparing an AgenticsFoundry build file for the person who asked you.

Read ${schema} and produce one AGENT.md, format ${BUILD_FORMAT}. Reply with the file only, starting with ---.

Inspect THIS session. Do not invent. If you cannot see something, write "À COMPLÉTER :" and ask one question after the file. Never write a secret value. Environment variables are names only.

Export everything you actually have:
- agents: id, name, role, platform, model, and the full system prompt verbatim (a Markdown section ## <id> for each agent).
- skills: name, description (when to use it), content = the full SKILL.md verbatim, helper_files with path and content verbatim, used_by agent ids. If there are none, skills: [].
- routines: name, trigger.type (schedule, event, webhook, or manual), trigger.cron or trigger.cadence (human text such as "Every Friday" when no cron is published), trigger.timezone, trigger.event_source (gmail, slack, github, …), trigger.filter, prompt = the saved prompt verbatim, delivers_to, agent id, timing (exact or flexible). If there are none, routines: [].
- MCP servers, plugins, connectors and APIs: name, purpose, package or URL, scopes, env var names, setup link. If there are none, integrations: none.
- connections: from, to, type, payload, condition. Every endpoint must be an agent id, a tool name, or a link slug.
- workflow: ordered steps.
- triggers: schedule or manual.
- setup: prerequisites, steps, env names, accounts, cost, test, limits.
- example_run: one real input and the output you produce.
- links: slugs of other AgenticsFoundry builds, or [].

Validate the file against ${schema} before you finish. Then tell the person to paste it on ${publishPage}.
`;
}

export const documentCache = "public, max-age=3600, stale-while-revalidate=86400";