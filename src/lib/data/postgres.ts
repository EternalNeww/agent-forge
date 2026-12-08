import { and, arrayContains, eq, gte, ilike, isNotNull, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { redactPublishedAgent, repairStoredAgentText } from "@/lib/account-privacy";
import { acceptsBuildFormat, BUILD_FORMAT, isPartialBuild, parseBuild, type BuildFile } from "@/lib/build-spec";
import { getDb } from "@/lib/db/client";
import { agentLinks, agents, copyEvents, likes, reports, users } from "@/lib/db/schema";
import type {
  Agent,
  AgentDraft,
  AgentListQuery,
  AgentRank,
  AgentTool,
  Board,
  Period,
  ProfileRank,
} from "@/lib/data/types";

const parentAgent = alias(agents, "parent_agent");

function bodyFromContent(content: string) {
  const match = content.match(/^---[\s\S]*?\n---\n?([\s\S]*)$/);
  return (match?.[1] ?? content).trim();
}

function emptySchedule(): BuildFile["schedule"] {
  return { cron: null, frequency: null, events: [], manual: true };
}

function buildFromRow(row: typeof agents.$inferSelect, links: string[]): BuildFile {
  if ((!row.agentsSpec || row.agentsSpec.length === 0) && acceptsBuildFormat(row.content)) {
    const parsed = parseBuild(row.content);
    if (parsed.file) return finishBuild({ ...parsed.file, links: links.length ? links : parsed.file.links });
  }
  return finishBuild({
    format: BUILD_FORMAT,
    slug: row.slug,
    name: row.name,
    summary: row.description,
    category: row.category ?? "general",
    notes: row.notes,
    license: row.license,
    version: row.version,
    tags: row.tags ?? [],
    agents: row.agentsSpec ?? [],
    connections: row.connections ?? [],
    schedule: row.schedule?.events ? row.schedule : emptySchedule(),
    workflow: row.workflow ?? [],
    setup: row.setup ?? { prerequisites: [], steps: [], env: [], accounts: [], cost: null, test: null, limits: null },
    exampleRun: row.exampleRun ?? { input: "", output: "" },
    skills: row.skills ?? [],
    routines: row.routines ?? [],
    links,
    integrationsNone: false,
    partial: false,
    score: row.completenessScore,
    checklist: [],
  });
}

function finishBuild(file: BuildFile): BuildFile {
  const partial = isPartialBuild(file);
  return { ...file, partial, score: partial ? Math.min(file.score, 80) : file.score };
}

type CatalogAgentRow = Omit<typeof agents.$inferSelect, "content"> & { content?: string };

const catalogAgentColumns = {
  id: agents.id,
  slug: agents.slug,
  name: agents.name,
  description: agents.description,
  contentHash: agents.contentHash,
  tags: agents.tags,
  tools: agents.tools,
  models: agents.models,
  authorId: agents.authorId,
  parentId: agents.parentId,
  copiesCount: agents.copiesCount,
  forksCount: agents.forksCount,
  likesCount: agents.likesCount,
  views: agents.views,
  verified: agents.verified,
  suspicious: agents.suspicious,
  license: agents.license,
  version: agents.version,
  category: agents.category,
  notes: agents.notes,
  agentsSpec: agents.agentsSpec,
  integrations: agents.integrations,
  connections: agents.connections,
  schedule: agents.schedule,
  workflow: agents.workflow,
  setup: agents.setup,
  exampleRun: agents.exampleRun,
  skills: agents.skills,
  routines: agents.routines,
  completenessScore: agents.completenessScore,
  createdAt: agents.createdAt,
  updatedAt: agents.updatedAt,
};

function rowToCatalogAgent(
  row: CatalogAgentRow,
  author: typeof users.$inferSelect,
  parent: { slug: string; name: string } | null,
  links: string[],
): Agent {
  const build = finishBuild(buildFromRow({ ...row, content: "" } as typeof agents.$inferSelect, links));
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.description,
    longDescription: "",
    useCase: row.description,
    models: row.models ?? [],
    tools: (row.tools ?? []) as AgentTool[],
    configUrl: null,
    authorId: row.authorId,
    author: {
      id: author.id,
      username: author.username,
      avatarUrl: author.avatarUrl,
      githubId: author.githubId,
    },
    tags: row.tags ?? [],
    stars: row.likesCount,
    forks: row.forksCount,
    views: row.views,
    copies: row.copiesCount,
    likes: row.likesCount,
    content: "",
    contentHash: row.contentHash,
    license: row.license,
    verified: row.verified,
    suspicious: row.suspicious,
    version: row.version,
    parentId: row.parentId,
    parentSlug: parent?.slug ?? null,
    parentName: parent?.name ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    build,
  };
}

function rowToAgent(
  row: typeof agents.$inferSelect,
  author: typeof users.$inferSelect,
  parent: { slug: string; name: string } | null,
  links: string[],
): Agent {
  const repaired = repairStoredAgentText(row.content);
  const content = repaired;
  let build = buildFromRow({ ...row, content }, links);
  if (repaired !== row.content) {
    const parsed = parseBuild(repaired);
    if (parsed.file) build = finishBuild({ ...parsed.file, links: links.length ? links : parsed.file.links });
  }
  const agent: Agent = {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.description,
    longDescription: bodyFromContent(content),
    useCase: row.description,
    models: row.models ?? [],
    tools: (row.tools ?? []) as AgentTool[],
    configUrl: null,
    authorId: row.authorId,
    author: {
      id: author.id,
      username: author.username,
      avatarUrl: author.avatarUrl,
      githubId: author.githubId,
    },
    tags: row.tags ?? [],
    stars: row.likesCount,
    forks: row.forksCount,
    views: row.views,
    copies: row.copiesCount,
    likes: row.likesCount,
    content,
    contentHash: row.contentHash,
    license: row.license,
    verified: row.verified,
    suspicious: row.suspicious,
    version: row.version,
    parentId: row.parentId,
    parentSlug: parent?.slug ?? null,
    parentName: parent?.name ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    build,
  };
  return redactPublishedAgent(agent);
}

async function linksByAgent() {
  const rows = await db().select().from(agentLinks);
  const map = new Map<string, string[]>();
  for (const row of rows) {
    const list = map.get(row.fromAgentId) ?? [];
    list.push(row.toSlug);
    map.set(row.fromAgentId, list);
  }
  return map;
}

function db() {
  const database = getDb();
  if (!database) throw new Error("DATABASE_URL manquant");
  return database;
}

function periodStart(period: Period) {
  if (period === "all") return null;
  const days = period === "7" ? 7 : 30;
  return new Date(Date.now() - days * 86400000);
}

function selectJoined() {
  return db()
    .select({
      agent: agents,
      author: users,
      parentSlug: parentAgent.slug,
      parentName: parentAgent.name,
    })
    .from(agents)
    .innerJoin(users, eq(agents.authorId, users.id))
    .leftJoin(parentAgent, eq(agents.parentId, parentAgent.id));
}

function selectJoinedCatalog() {
  return db()
    .select({
      agent: catalogAgentColumns,
      author: users,
      parentSlug: parentAgent.slug,
      parentName: parentAgent.name,
    })
    .from(agents)
    .innerJoin(users, eq(agents.authorId, users.id))
    .leftJoin(parentAgent, eq(agents.parentId, parentAgent.id));
}

export async function listAgents(query: AgentListQuery = {}): Promise<Agent[]> {
  const search = query.search?.trim();
  const tag = query.tag?.trim();
  const filters = [];
  if (tag) filters.push(arrayContains(agents.tags, [tag]));
  if (search) {
    const pattern = `%${search.replace(/[%_]/g, "")}%`;
    filters.push(
      or(
        ilike(agents.name, pattern),
        ilike(agents.description, pattern),
        ilike(agents.content, pattern),
      ),
    );
  }
  const rows = await selectJoinedCatalog().where(filters.length ? and(...filters) : undefined);
  const links = await linksByAgent();
  const mapped = rows.map((row) =>
    rowToCatalogAgent(
      row.agent,
      row.author,
      row.parentSlug ? { slug: row.parentSlug, name: row.parentName ?? row.parentSlug } : null,
      links.get(row.agent.id) ?? [],
    ),
  );
  mapped.sort((a, b) => {
    const partial = Number(a.build.partial) - Number(b.build.partial);
    if (partial) return partial;
    if (query.sort === "recent") return b.updatedAt.localeCompare(a.updatedAt) || a.name.localeCompare(b.name, "fr");
    return (
      b.likes - a.likes ||
      b.copies - a.copies ||
      b.forks - a.forks ||
      b.build.score - a.build.score ||
      b.updatedAt.localeCompare(a.updatedAt) ||
      a.name.localeCompare(b.name, "fr")
    );
  });
  return mapped;
}

export async function getAgentBySlug(slug: string): Promise<Agent | null> {
  const rows = await selectJoined().where(eq(agents.slug, slug)).limit(1);
  const row = rows[0];
  if (!row) return null;
  const links = await linksByAgent();
  return rowToAgent(
    row.agent,
    row.author,
    row.parentSlug ? { slug: row.parentSlug, name: row.parentName ?? row.parentSlug } : null,
    links.get(row.agent.id) ?? [],
  );
}

export async function listTags() {
  const rows = await db().select({ tags: agents.tags }).from(agents);
  const counts = new Map<string, number>();
  for (const row of rows) {
    for (const tag of row.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "fr"));
}

export async function recordView(slug: string) {
  await db()
    .update(agents)
    .set({ views: sql`${agents.views} + 1` })
    .where(eq(agents.slug, slug));
}

export async function createAgent(draft: AgentDraft, authorId: string): Promise<Agent> {
  const [created] = await db()
    .insert(agents)
    .values({
      slug: draft.slug,
      name: draft.name,
      description: draft.shortDescription,
      content: draft.content,
      contentHash: draft.contentHash,
      tags: draft.tags,
      tools: draft.tools,
      models: draft.models,
      authorId,
      parentId: draft.parentId,
      license: draft.license,
      verified: draft.verified,
      suspicious: draft.suspicious,
      version: draft.version,
      category: draft.build.category,
      notes: draft.build.notes,
      agentsSpec: draft.build.agents,
      integrations: draft.build.agents.flatMap((agent) => [...agent.mcpServers, ...agent.integrations]),
      connections: draft.build.connections,
      schedule: draft.build.schedule,
      workflow: draft.build.workflow,
      setup: draft.build.setup,
      exampleRun: draft.build.exampleRun,
      skills: draft.build.skills,
      routines: draft.build.routines,
      completenessScore: draft.build.score,
    })
    .returning();
  if (!created) throw new Error("Insertion impossible");
  if (draft.build.links.length) {
    await db()
      .insert(agentLinks)
      .values(draft.build.links.map((toSlug) => ({ fromAgentId: created.id, toSlug })))
      .onConflictDoNothing();
  }
  if (draft.parentId) {
    await db()
      .update(agents)
      .set({ forksCount: sql`${agents.forksCount} + 1`, updatedAt: new Date() })
      .where(eq(agents.id, draft.parentId));
  }
  const agent = await getAgentBySlug(created.slug);
  if (!agent) throw new Error("Agent introuvable après insertion");
  return agent;
}

export async function recordCopy(slug: string, ipHash: string, oncePerDay = false) {
  const agent = await getAgentBySlug(slug);
  if (!agent) return { ok: false as const, error: "Agent introuvable." };
  if (oncePerDay) {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    const [existing] = await db()
      .select({ id: copyEvents.id })
      .from(copyEvents)
      .where(and(eq(copyEvents.agentId, agent.id), eq(copyEvents.ipHash, ipHash), gte(copyEvents.createdAt, start)))
      .limit(1);
    if (existing) {
      return { ok: true as const, copies: agent.copies, content: agent.content, hash: agent.contentHash, counted: false as const };
    }
  }
  await db().insert(copyEvents).values({ agentId: agent.id, ipHash });
  const [updated] = await db()
    .update(agents)
    .set({ copiesCount: sql`${agents.copiesCount} + 1` })
    .where(eq(agents.id, agent.id))
    .returning({ copies: agents.copiesCount });
  return {
    ok: true as const,
    copies: updated?.copies ?? agent.copies + 1,
    content: agent.content,
    hash: agent.contentHash,
    counted: true as const,
  };
}

export async function toggleLike(slug: string, userId: string) {
  const agent = await getAgentBySlug(slug);
  if (!agent) return { ok: false as const, error: "Agent introuvable." };
  const existing = await db()
    .select()
    .from(likes)
    .where(and(eq(likes.userId, userId), eq(likes.agentId, agent.id)))
    .limit(1);
  if (existing[0]) {
    await db().delete(likes).where(and(eq(likes.userId, userId), eq(likes.agentId, agent.id)));
    const [updated] = await db()
      .update(agents)
      .set({ likesCount: sql`greatest(${agents.likesCount} - 1, 0)` })
      .where(eq(agents.id, agent.id))
      .returning({ likes: agents.likesCount });
    return { ok: true as const, liked: false, likes: updated?.likes ?? Math.max(0, agent.likes - 1) };
  }
  await db().insert(likes).values({ userId, agentId: agent.id });
  const [updated] = await db()
    .update(agents)
    .set({ likesCount: sql`${agents.likesCount} + 1` })
    .where(eq(agents.id, agent.id))
    .returning({ likes: agents.likesCount });
  return { ok: true as const, liked: true, likes: updated?.likes ?? agent.likes + 1 };
}

export async function hasLike(slug: string, userId: string) {
  const agent = await getAgentBySlug(slug);
  if (!agent) return false;
  const rows = await db()
    .select()
    .from(likes)
    .where(and(eq(likes.userId, userId), eq(likes.agentId, agent.id)))
    .limit(1);
  return Boolean(rows[0]);
}

export async function reportAgent(slug: string, reason: string, reporterId?: string | null) {
  const agent = await getAgentBySlug(slug);
  if (!agent) return { ok: false as const, error: "Agent introuvable." };
  await db().insert(reports).values({
    agentId: agent.id,
    reporterId: reporterId ?? null,
    reason: reason.slice(0, 500),
  });
  return { ok: true as const };
}

export async function leaderboard(board: Board, period: Period): Promise<ProfileRank[] | AgentRank[]> {
  const start = periodStart(period);
  const rows = await db()
    .select({
      slug: agents.slug,
      name: agents.name,
      username: users.username,
      copies: agents.copiesCount,
      forks: agents.forksCount,
      likes: agents.likesCount,
      id: agents.id,
      createdAt: agents.createdAt,
      completeness: agents.completenessScore,
      updatedAt: agents.updatedAt,
    })
    .from(agents)
    .innerJoin(users, eq(agents.authorId, users.id));

  const copyCounts = new Map<string, number>();
  const likeCounts = new Map<string, number>();
  const forkCounts = new Map<string, number>();
  if (start) {
    const copies = await db()
      .select({ agentId: copyEvents.agentId, total: sql<number>`count(*)::int` })
      .from(copyEvents)
      .where(gte(copyEvents.createdAt, start))
      .groupBy(copyEvents.agentId);
    for (const row of copies) copyCounts.set(row.agentId, Number(row.total));
    const liked = await db()
      .select({ agentId: likes.agentId, total: sql<number>`count(*)::int` })
      .from(likes)
      .where(gte(likes.createdAt, start))
      .groupBy(likes.agentId);
    for (const row of liked) likeCounts.set(row.agentId, Number(row.total));
    const forked = await db()
      .select({ parentId: agents.parentId, total: sql<number>`count(*)::int` })
      .from(agents)
      .where(and(isNotNull(agents.parentId), gte(agents.createdAt, start)))
      .groupBy(agents.parentId);
    for (const row of forked) {
      if (row.parentId) forkCounts.set(row.parentId, Number(row.total));
    }
  }

  const scored = rows.map((row) => ({
    ...row,
    copiesValue: start ? (copyCounts.get(row.id) ?? 0) : row.copies,
    likesValue: start ? (likeCounts.get(row.id) ?? 0) : row.likes,
    forksValue: start ? (forkCounts.get(row.id) ?? 0) : row.forks,
    publishedInWindow: !start || row.createdAt >= start,
  }));

  if (board === "profiles") {
    const byAuthor = new Map<string, ProfileRank>();
    for (const row of scored) {
      const current = byAuthor.get(row.username) ?? {
        username: row.username,
        score: 0,
        agents: 0,
        forks: 0,
        likes: 0,
        copies: 0,
      };
      if (row.publishedInWindow) current.agents += 1;
      current.forks += row.forksValue;
      current.likes += row.likesValue;
      current.copies += row.copiesValue;
      current.score += row.copiesValue + row.forksValue + row.likesValue;
      byAuthor.set(row.username, current);
    }
    return [...byAuthor.values()]
      .filter((item) => !start || item.score > 0 || item.agents > 0)
      .sort((a, b) => {
        const rowsA = scored.filter((row) => row.username === a.username);
        const rowsB = scored.filter((row) => row.username === b.username);
        const completeA = Math.max(0, ...rowsA.map((row) => row.completeness));
        const completeB = Math.max(0, ...rowsB.map((row) => row.completeness));
        const recentA = rowsA.reduce((latest, row) => (row.updatedAt > latest ? row.updatedAt : latest), new Date(0));
        const recentB = rowsB.reduce((latest, row) => (row.updatedAt > latest ? row.updatedAt : latest), new Date(0));
        return b.score - a.score || completeB - completeA || recentB.getTime() - recentA.getTime() || a.username.localeCompare(b.username, "fr");
      });
  }

  return scored
    .map((row) => ({
      slug: row.slug,
      name: row.name,
      author: row.username,
      value: board === "copies" ? row.copiesValue : board === "forks" ? row.forksValue : row.likesValue,
      completeness: row.completeness,
      updatedAt: row.updatedAt.toISOString(),
    }))
    .sort(
      (a, b) =>
        b.value - a.value ||
        b.completeness - a.completeness ||
        b.updatedAt.localeCompare(a.updatedAt) ||
        a.name.localeCompare(b.name, "fr"),
    );
}

export async function profileByUsername(username: string) {
  const [author] = await db().select().from(users).where(eq(users.username, username)).limit(1);
  if (!author) return null;
  const rows = await selectJoined().where(eq(agents.authorId, author.id));
  const links = await linksByAgent();
  const list = rows.map((row) =>
    rowToAgent(
      row.agent,
      row.author,
      row.parentSlug ? { slug: row.parentSlug, name: row.parentName ?? row.parentSlug } : null,
      links.get(row.agent.id) ?? [],
    ),
  );
  return {
    profile: {
      id: author.id,
      username: author.username,
      avatarUrl: author.avatarUrl,
      githubId: author.githubId,
    },
    agents: list,
    totals: {
      agents: list.length,
      copies: list.reduce((sum, agent) => sum + agent.copies, 0),
      forks: list.reduce((sum, agent) => sum + agent.forks, 0),
      likes: list.reduce((sum, agent) => sum + agent.likes, 0),
    },
  };
}
