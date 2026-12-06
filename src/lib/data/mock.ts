import { createHash } from "crypto";
import { flattenModels, flattenTools, parseBuild, renderBuild } from "@/lib/build-spec";
import { demoBuilds } from "@/lib/data/demo-builds";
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

function copiesFor(stars: number, forks: number) {
  return Math.round(stars * 1.8 + forks * 4);
}

for (const demo of demoBuilds) {
  const copies = copiesFor(demo.stars, demo.forks);
  const content = renderBuild(demo.source);
  const parsed = parseBuild(content);
  if (!parsed.file || parsed.errors.length) {
    throw new Error(`${demo.source.slug}: ${parsed.errors.map((issue) => issue.message).join(" | ")}`);
  }
  const file = parsed.file;
  store.push({
    id: demo.id,
    slug: file.slug,
    name: file.name,
    shortDescription: file.summary,
    longDescription: file.agents.map((agent) => agent.instructions).join("\n\n"),
    useCase: file.summary,
    models: flattenModels(file),
    tools: flattenTools(file),
    configUrl: null,
    authorId: demo.author.id,
    author: demo.author,
    tags: file.tags,
    stars: demo.stars,
    forks: demo.forks,
    views: demo.views,
    version: file.version,
    parentId: demo.parentId,
    parentSlug: null,
    parentName: null,
    createdAt: demo.createdAt,
    updatedAt: demo.updatedAt,
    copies,
    likes: demo.stars,
    content,
    contentHash: createHash("sha256").update(content).digest("hex"),
    license: file.license,
    verified: file.score === 100,
    suspicious: false,
    build: file,
  });
  const now = Date.now();
  for (let index = 0; index < copies; index += 1) {
    const week = Math.max(1, Math.round(copies * 0.12));
    const month = Math.max(week, Math.round(copies * 0.4));
    let age = 50 * 86400000;
    if (index < week) age = (index / week) * 6 * 86400000;
    else if (index < month) age = 8 * 86400000 + ((index - week) / Math.max(1, month - week)) * 20 * 86400000;
    copyEvents.push({ slug: file.slug, at: new Date(now - age).toISOString() });
  }
}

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
    return b.likes - a.likes || b.copies - a.copies || a.name.localeCompare(b.name, "fr");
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
      current.agents += 1;
      current.forks += forks;
      current.likes += likes;
      current.copies += copiesInPeriod(agent.slug, period);
      current.score += forks + likes;
      byAuthor.set(agent.author.username, current);
    }
    return [...byAuthor.values()].sort((a, b) => b.score - a.score || a.username.localeCompare(b.username, "fr"));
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
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, "fr"));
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
