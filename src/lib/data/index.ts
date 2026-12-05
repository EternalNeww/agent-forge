import type { AgentDraft, AgentListQuery } from "@/lib/data/types";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import * as mock from "@/lib/data/mock";

async function repository() {
  if (!isSupabaseConfigured()) return mock;
  return import("@/lib/data/supabase");
}

export async function listAgents(query: AgentListQuery = {}) {
  const repo = await repository();
  return repo.listAgents(query);
}

export async function getAgentBySlug(slug: string) {
  const repo = await repository();
  return repo.getAgentBySlug(slug);
}

export async function listTags() {
  const repo = await repository();
  return repo.listTags();
}

export async function recordView(slug: string) {
  const repo = await repository();
  return repo.recordView(slug);
}

export async function createAgent(draft: AgentDraft, authorId: string) {
  const repo = await repository();
  return repo.createAgent(draft, authorId);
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
