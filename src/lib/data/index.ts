import { unstable_cache } from "next/cache";
import type { AgentDraft, AgentListQuery, Board, Period } from "@/lib/data/types";
import { hasDatabase } from "@/lib/db/client";
import * as mock from "@/lib/data/mock";

const AGENT_LIST_REVALIDATE = 30;

async function repository() {
  if (!hasDatabase()) return mock;
  return import("@/lib/data/postgres");
}

function listAgentsCached(query: AgentListQuery) {
  const key = JSON.stringify({
    search: query.search ?? "",
    tag: query.tag ?? "",
    sort: query.sort ?? "popular",
  });
  return unstable_cache(
    async () => {
      const repo = await repository();
      return repo.listAgents(query);
    },
    ["list-agents", key],
    { revalidate: AGENT_LIST_REVALIDATE, tags: ["agents"] },
  )();
}

export async function listAgents(query: AgentListQuery = {}) {
  if (!hasDatabase()) return mock.listAgents(query);
  return listAgentsCached(query);
}

export async function getAgentBySlug(slug: string) {
  const repo = await repository();
  return repo.getAgentBySlug(slug);
}

const listTagsCached = unstable_cache(
  async () => {
    const repo = await repository();
    return repo.listTags();
  },
  ["list-tags"],
  { revalidate: AGENT_LIST_REVALIDATE, tags: ["agents"] },
);

export async function listTags() {
  if (!hasDatabase()) return mock.listTags();
  return listTagsCached();
}

export async function recordView(slug: string) {
  const repo = await repository();
  return repo.recordView(slug);
}

export async function createAgent(draft: AgentDraft, authorId: string) {
  const repo = await repository();
  return repo.createAgent(draft, authorId);
}

export async function recordCopy(slug: string, actor: string, oncePerDay = false) {
  const repo = await repository();
  return repo.recordCopy(slug, actor, oncePerDay);
}

export async function toggleLike(slug: string, actor: string) {
  const repo = await repository();
  return repo.toggleLike(slug, actor);
}

export async function hasLike(slug: string, actor: string) {
  const repo = await repository();
  return repo.hasLike(slug, actor);
}

export async function reportAgent(slug: string, reason: string, reporterId?: string | null) {
  const repo = await repository();
  return repo.reportAgent(slug, reason, reporterId);
}

function leaderboardCached(board: Board, period: Period) {
  return unstable_cache(
    async () => {
      const repo = await repository();
      return repo.leaderboard(board, period);
    },
    ["leaderboard", board, period],
    { revalidate: AGENT_LIST_REVALIDATE, tags: ["agents"] },
  )();
}

export async function leaderboard(board: Board, period: Period) {
  if (!hasDatabase()) return mock.leaderboard(board, period);
  return leaderboardCached(board, period);
}

export async function profileByUsername(username: string) {
  const repo = await repository();
  return repo.profileByUsername(username);
}

export async function suggestForkSlug(slug: string) {
  const base = `${slug}-fork`.replace(/-fork-fork$/, "-fork").slice(0, 48);
  let candidate = base;
  for (let index = 2; index <= 20; index += 1) {
    const existing = await getAgentBySlug(candidate);
    if (!existing) return candidate;
    candidate = `${base}-${index}`.slice(0, 60);
  }
  return `${base}-${Date.now().toString(36)}`.slice(0, 60);
}
