import { seedAgents } from "@/lib/data/mock-seed";
import type { Agent, AgentDraft, AgentListQuery, TagCount } from "@/lib/data/types";

const store: Agent[] = structuredClone(seedAgents);

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function hydrate(agent: Agent): Agent {
  if (!agent.parentId) {
    return { ...agent, parentSlug: null, parentName: null };
  }
  const parent = store.find((item) => item.id === agent.parentId);
  return {
    ...agent,
    parentSlug: parent?.slug ?? agent.parentSlug,
    parentName: parent?.name ?? agent.parentName,
  };
}

export async function listAgents(query: AgentListQuery = {}): Promise<Agent[]> {
  const search = normalize(query.search?.trim() ?? "");
  const tag = query.tag?.trim().toLowerCase() ?? "";
  const sort = query.sort === "recent" ? "recent" : "popular";

  const filtered = store.filter((agent) => {
    if (tag && !agent.tags.some((item) => item.toLowerCase() === tag)) return false;
    if (!search) return true;
    const haystack = normalize(
      [
        agent.name,
        agent.shortDescription,
        agent.longDescription,
        agent.useCase,
        agent.author.username,
        agent.tags.join(" "),
        agent.models.join(" "),
      ].join("\n"),
    );
    return haystack.includes(search);
  });

  filtered.sort((a, b) => {
    if (sort === "recent") return b.updatedAt.localeCompare(a.updatedAt);
    return b.stars - a.stars || b.forks - a.forks || a.name.localeCompare(b.name, "fr");
  });

  return filtered.map(hydrate);
}

export async function getAgentBySlug(slug: string): Promise<Agent | null> {
  const agent = store.find((item) => item.slug === slug);
  return agent ? hydrate(agent) : null;
}

export async function listTags(): Promise<TagCount[]> {
  const counts = new Map<string, number>();
  for (const agent of store) {
    for (const tag of agent.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "fr"));
}

export async function recordView(slug: string): Promise<void> {
  const agent = store.find((item) => item.slug === slug);
  if (agent) agent.views += 1;
}

export async function createAgent(draft: AgentDraft, authorId: string): Promise<Agent> {
  void draft;
  void authorId;
  throw new Error("Supabase n'est pas configuré");
}
