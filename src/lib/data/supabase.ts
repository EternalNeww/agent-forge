import { createClient } from "@/lib/supabase/server";
import type {
  Agent,
  AgentDraft,
  AgentListQuery,
  AgentTool,
  Profile,
  TagCount,
  ToolType,
} from "@/lib/data/types";

const AGENT_SELECT = `
  id,
  slug,
  name,
  short_description,
  long_description,
  use_case,
  models,
  tools,
  config_url,
  author_id,
  tags,
  stars,
  forks,
  views,
  version,
  parent_id,
  created_at,
  updated_at,
  author:profiles!agents_author_id_fkey (id, username, avatar_url, github_id),
  parent:agents!agents_parent_id_fkey (slug, name)
`;

type ProfileRow = {
  id: string;
  username: string;
  avatar_url: string | null;
  github_id: string | null;
};

type ParentRow = {
  slug: string;
  name: string;
};

type AgentRow = {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  long_description: string;
  use_case: string;
  models: string[] | null;
  tools: unknown;
  config_url: string | null;
  author_id: string;
  tags: string[] | null;
  stars: number;
  forks: number;
  views: number;
  version: string;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
  author: ProfileRow | ProfileRow[] | null;
  parent: ParentRow | ParentRow[] | null;
};

function one<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value;
}

function mapTools(value: unknown): AgentTool[] {
  if (!Array.isArray(value)) return [];
  const tools: AgentTool[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const tool = item as Record<string, unknown>;
    const type = tool.type;
    if (type !== "mcp" && type !== "api" && type !== "custom") continue;
    if (typeof tool.name !== "string" || typeof tool.description !== "string") continue;
    tools.push({ name: tool.name, type: type as ToolType, description: tool.description });
  }
  return tools;
}

function mapProfile(row: ProfileRow | null, authorId: string): Profile {
  return {
    id: row?.id ?? authorId,
    username: row?.username ?? "auteur",
    avatarUrl: row?.avatar_url ?? null,
    githubId: row?.github_id ?? null,
  };
}

function mapAgent(row: AgentRow): Agent {
  const parent = one(row.parent);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    longDescription: row.long_description,
    useCase: row.use_case,
    models: row.models ?? [],
    tools: mapTools(row.tools),
    configUrl: row.config_url,
    authorId: row.author_id,
    author: mapProfile(one(row.author), row.author_id),
    tags: row.tags ?? [],
    stars: row.stars,
    forks: row.forks,
    views: row.views,
    version: row.version,
    parentId: row.parent_id,
    parentSlug: parent?.slug ?? null,
    parentName: parent?.name ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function sanitizeSearch(search: string) {
  return search.replace(/[%_,.()"'\\]/g, " ").trim().slice(0, 80);
}

export async function listAgents(query: AgentListQuery = {}): Promise<Agent[]> {
  const supabase = await createClient();
  let request = supabase.from("agents").select(AGENT_SELECT);
  const tag = query.tag?.trim();
  const search = sanitizeSearch(query.search ?? "");

  if (tag) request = request.contains("tags", [tag]);
  if (search) {
    request = request.or(
      `name.ilike.%${search}%,short_description.ilike.%${search}%,long_description.ilike.%${search}%,use_case.ilike.%${search}%`,
    );
  }

  if (query.sort === "recent") {
    request = request.order("updated_at", { ascending: false });
  } else {
    request = request.order("stars", { ascending: false }).order("forks", { ascending: false });
  }

  const { data, error } = await request;
  if (error) throw error;
  return ((data ?? []) as unknown as AgentRow[]).map(mapAgent);
}

export async function getAgentBySlug(slug: string): Promise<Agent | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("agents")
    .select(AGENT_SELECT)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapAgent(data as unknown as AgentRow);
}

export async function listTags(): Promise<TagCount[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("agents").select("tags");
  if (error) throw error;
  const counts = new Map<string, number>();
  for (const row of data ?? []) {
    const tags = (row as { tags: string[] | null }).tags ?? [];
    for (const tag of tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "fr"));
}

export async function recordView(slug: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("increment_agent_views", { agent_slug: slug });
  if (error) throw error;
}

export async function createAgent(draft: AgentDraft, authorId: string): Promise<Agent> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("agents")
    .insert({
      slug: draft.slug,
      name: draft.name,
      short_description: draft.shortDescription,
      long_description: draft.longDescription,
      use_case: draft.useCase,
      models: draft.models,
      tools: draft.tools,
      config_url: draft.configUrl,
      author_id: authorId,
      tags: draft.tags,
      version: draft.version,
      parent_id: draft.parentId,
      stars: 0,
      forks: 0,
      views: 0,
    })
    .select(AGENT_SELECT)
    .single();
  if (error) throw error;
  return mapAgent(data as unknown as AgentRow);
}
