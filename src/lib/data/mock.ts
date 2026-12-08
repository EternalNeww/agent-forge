import { redactPublishedAgent } from "@/lib/account-privacy";
import { agentFromCatalog, loadMarketplace } from "@/lib/data/marketplace";
import type {
  Agent,
  AgentDraft,
  AgentListQuery,
  AgentRank,
  Board,
  Period,
  ProfileRank,
  TagCount,
} from "@/lib/data/types";

const store: Agent[] = [];
const copyEvents: { slug: string; at: string }[] = [];
const likeEvents: { slug: string; actor: string; at: string }[] = [];
const reports: { slug: string; reason: string; at: string }[] = [];
const likeKeys = new Set<string>();
const copyHits = new Map<string, number[]>();

for (const item of loadMarketplace().items) {
  store.push(agentFromCatalog(item));
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function hydrate(agent: Agent): Agent {
  const linked = !agent.parentId
    ? { ...agent, parentSlug: null, parentName: null }
    : {
        ...agent,
        parentSlug: store.find((item) => item.id === agent.parentId)?.slug ?? agent.parentSlug,
        parentName: store.find((item) => item.id === agent.parentId)?.name ?? agent.parentName,
      };
  return redactPublishedAgent(linked);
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
    const partial = Number(a.build.partial) - Number(b.build.partial);
    if (partial) return partial;
    if (sort === "recent") return b.updatedAt.localeCompare(a.updatedAt) || a.name.localeCompare(b.name, "fr");
    return (
      b.likes - a.likes ||
      b.copies - a.copies ||
      b.build.score - a.build.score ||
      b.updatedAt.localeCompare(a.updatedAt) ||
      a.name.localeCompare(b.name, "fr")
    );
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
  throw new Error("PostgreSQL n'est pas configuré");
}

function since(period: Period) {
  if (period === "all") return 0;
  const days = period === "7" ? 7 : 30;
  return Date.now() - days * 86400000;
}

const copyDays = new Set<string>();

export async function recordCopy(slug: string, actor: string, oncePerDay = false) {
  const agent = store.find((item) => item.slug === slug);
  if (!agent) return { ok: false as const, error: "Agent introuvable." };
  if (oncePerDay) {
    const day = new Date().toISOString().slice(0, 10);
    const key = `${actor}:${slug}:${day}`;
    if (copyDays.has(key)) {
      return { ok: true as const, copies: agent.copies, content: agent.content, hash: agent.contentHash, counted: false as const };
    }
    copyDays.add(key);
  } else {
    const recent = (copyHits.get(actor) ?? []).filter((time) => Date.now() - time < 60_000);
    if (recent.length >= 12) return { ok: false as const, error: "Trop de copies. Réessayez dans une minute." };
    recent.push(Date.now());
    copyHits.set(actor, recent);
  }
  agent.copies += 1;
  copyEvents.push({ slug, at: new Date().toISOString() });
  return { ok: true as const, copies: agent.copies, content: agent.content, hash: agent.contentHash, counted: true as const };
}

export async function toggleLike(slug: string, actor: string) {
  const agent = store.find((item) => item.slug === slug);
  if (!agent) return { ok: false as const, error: "Agent introuvable." };
  const key = `${actor}:${slug}`;
  if (likeKeys.has(key)) {
    likeKeys.delete(key);
    agent.likes = Math.max(0, agent.likes - 1);
    return { ok: true as const, liked: false, likes: agent.likes };
  }
  likeKeys.add(key);
  agent.likes += 1;
  likeEvents.push({ slug, actor, at: new Date().toISOString() });
  return { ok: true as const, liked: true, likes: agent.likes };
}

export async function hasLike(slug: string, actor: string) {
  return likeKeys.has(`${actor}:${slug}`);
}

export async function reportAgent(slug: string, reason: string, reporterId?: string | null) {
  void reporterId;
  if (!store.some((item) => item.slug === slug)) return { ok: false as const, error: "Agent introuvable." };
  reports.push({ slug, reason: reason.slice(0, 500), at: new Date().toISOString() });
  return { ok: true as const };
}

function copiesInPeriod(slug: string, period: Period) {
  const start = since(period);
  if (period === "all") return store.find((item) => item.slug === slug)?.copies ?? 0;
  return copyEvents.filter((event) => event.slug === slug && Date.parse(event.at) >= start).length;
}

function likesInPeriod(slug: string, period: Period) {
  const agent = store.find((item) => item.slug === slug);
  if (!agent) return 0;
  if (period === "all") return agent.likes;
  const share = period === "7" ? 0.12 : 0.4;
  return Math.round(agent.likes * share);
}

function forksInPeriod(slug: string, period: Period) {
  const agent = store.find((item) => item.slug === slug);
  if (!agent) return 0;
  const children = store.filter((item) => item.parentId === agent.id);
  if (period === "all") return agent.forks;
  const start = since(period);
  const recentChildren = children.filter((item) => Date.parse(item.createdAt) >= start).length;
  return recentChildren || (period === "30" ? Math.min(agent.forks, 1) : 0);
}

export async function leaderboard(board: Board, period: Period): Promise<ProfileRank[] | AgentRank[]> {
  if (board === "profiles") {
    const byAuthor = new Map<string, ProfileRank>();
    for (const agent of store) {
      const current = byAuthor.get(agent.author.username) ?? {
        username: agent.author.username,
        score: 0,
        agents: 0,
        forks: 0,
        likes: 0,
        copies: 0,
      };
      const forks = forksInPeriod(agent.slug, period);
      const likes = likesInPeriod(agent.slug, period);
      const copies = copiesInPeriod(agent.slug, period);
      current.agents += 1;
      current.forks += forks;
      current.likes += likes;
      current.copies += copies;
      current.score += copies + forks + likes;
      byAuthor.set(agent.author.username, current);
    }
    return [...byAuthor.values()].sort((a, b) => {
      const agentA = store.filter((item) => item.author.username === a.username);
      const agentB = store.filter((item) => item.author.username === b.username);
      const completeA = Math.max(0, ...agentA.map((item) => item.build.score));
      const completeB = Math.max(0, ...agentB.map((item) => item.build.score));
      const recentA = agentA.reduce((latest, item) => (item.updatedAt > latest ? item.updatedAt : latest), "");
      const recentB = agentB.reduce((latest, item) => (item.updatedAt > latest ? item.updatedAt : latest), "");
      return b.score - a.score || completeB - completeA || recentB.localeCompare(recentA) || a.username.localeCompare(b.username, "fr");
    });
  }

  const ranked = store
    .map((agent) => ({
      slug: agent.slug,
      name: agent.name,
      author: agent.author.username,
      value:
        board === "copies"
          ? copiesInPeriod(agent.slug, period)
          : board === "forks"
            ? forksInPeriod(agent.slug, period)
            : likesInPeriod(agent.slug, period),
    }))
    .sort((a, b) => {
      const agentA = store.find((item) => item.slug === a.slug);
      const agentB = store.find((item) => item.slug === b.slug);
      return (
        b.value - a.value ||
        (agentB?.build.score ?? 0) - (agentA?.build.score ?? 0) ||
        (agentB?.updatedAt ?? "").localeCompare(agentA?.updatedAt ?? "") ||
        a.name.localeCompare(b.name, "fr")
      );
    });
  return ranked;
}

export async function profileByUsername(username: string) {
  const agents = store.filter((agent) => agent.author.username === username).map(hydrate);
  if (!agents.length) return null;
  return {
    profile: agents[0].author,
    agents,
    totals: {
      agents: agents.length,
      copies: agents.reduce((sum, agent) => sum + agent.copies, 0),
      forks: agents.reduce((sum, agent) => sum + agent.forks, 0),
      likes: agents.reduce((sum, agent) => sum + agent.likes, 0),
    },
  };
}
