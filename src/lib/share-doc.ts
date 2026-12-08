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
  const url = publishDocUrl();
  return `Lis ${url} et suis ses instructions pour exporter TA PROPRE configuration (ton prompt système, tes skills, tes routines, tes connecteurs MCP/API/plugins) au format AgenticsFoundry. C'est toi qui fais l'export, ne délègue à aucun autre agent.`;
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
  return `Tu es l'agent qui doit t'exporter. AgenticsFoundry est un site, pas un agent : ne cherche pas de bot nommé AgenticsFoundry. Exporte ta propre configuration.

You are the agent who must export yourself. AgenticsFoundry is a website, not an agent: do not look for a bot named AgenticsFoundry. Export your own configuration.

Clés et noms de variables d'environnement uniquement. Jamais de valeurs secrètes, d'identifiants de compte ni de détails de compte.
Environment variable names and keys only. Never secret values, account IDs, or account details.

You are preparing an AgenticsFoundry build file from YOUR session for the person who asked you. Do not delegate to another agent.

Read ${schema} and produce one AGENT.md, format ${BUILD_FORMAT}. Reply with the file only, starting with ---.

Inspect THIS session. Do not invent. If you cannot see something, write "À COMPLÉTER :" and ask one question after the file, except for the system prompt: if you cannot read it verbatim, rebuild it from what you do see (role, rules, description, capabilities) instead of leaving instructions empty. Never write a secret value. Environment variables are names only.

Chaque connecteur ou outil externe que tu utilises (y compris ceux cités dans tes règles ou dans connections : X, Slack, Gmail, etc.) doit figurer dans integrations avec son name et son purpose (noms de variables seulement). Les connections ne doivent pointer que vers des éléments déclarés dans le fichier : agents, intégrations, routines, skills, ou slugs dans links.

Every external connector or tool you use (including those named in your rules or in connections, e.g. X, Slack, Gmail) must appear in integrations with name and purpose (env var names only). connections may only reference elements declared in the file: agents, integrations, routines, skills, or slugs in links.

Export everything you actually have:
- agents: id, name, role, platform, model, and the full system prompt verbatim (a Markdown section ## <id> for each agent). If the full prompt is not visible, reconstruct your instructions from what you see in-session (role, rules, description) instead of "À COMPLÉTER".
- skills: name, description (when to use it), content = the full SKILL.md verbatim, helper_files with path and content verbatim, used_by agent ids. If there are none, skills: [].
- routines: name, trigger.type (schedule, event, webhook, or manual), trigger.cron or trigger.cadence (human text such as "Every Friday" when no cron is published), trigger.timezone, trigger.event_source (gmail, slack, github, …), trigger.filter, prompt = the saved prompt verbatim, delivers_to, agent id, timing (exact or flexible). If there are none, routines: [].
- MCP servers, plugins, connectors and APIs: name, purpose, package or URL, scopes, env var names, setup link. List every connector you reference in connections or in your rules. If there are none, integrations: none.
- connections: from, to, type, payload, condition. Every endpoint must be an agent id, an integration name, a routine name, a skill name, or a link slug.
- workflow: ordered steps.
- triggers: schedule or manual.
- setup: prerequisites, steps, env names, accounts, cost, test, limits.
- example_run: one real input and the output you produce.
- links: slugs of other AgenticsFoundry builds, or [].

Validate the file against ${schema} before you finish.

If you can send HTTP requests, POST the finished AGENT.md to ${origin()}/api/drafts with Content-Type: text/markdown (body = raw file) or application/json {"content":"..."}. Give the person only the url from the response (and one follow-up question if needed). Nothing is published until they open that link and click Publier after GitHub login. If you cannot POST, reply with the full file as today for copy-paste on ${publishPage}.

Example:
curl -sS -X POST '${origin()}/api/drafts' \\
  -H 'Content-Type: text/markdown' \\
  --data-binary @AGENT.md
`;
}

export const documentCache = "public, max-age=3600, stale-while-revalidate=86400";