export type ToolType = "mcp" | "api" | "custom";

export type AgentTool = {
  name: string;
  type: ToolType;
  description: string;
};

export type Profile = {
  id: string;
  username: string;
  avatarUrl: string | null;
  githubId: string | null;
};

export type Agent = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  useCase: string;
  models: string[];
  tools: AgentTool[];
  configUrl: string | null;
  authorId: string;
  author: Profile;
  tags: string[];
  stars: number;
  forks: number;
  views: number;
  version: string;
  parentId: string | null;
  parentSlug: string | null;
  parentName: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AgentSort = "popular" | "recent";

export type AgentListQuery = {
  search?: string;
  tag?: string;
  sort?: AgentSort;
};

export type AgentDraft = {
  slug: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  useCase: string;
  models: string[];
  tools: AgentTool[];
  configUrl: string | null;
  tags: string[];
  version: string;
  parentId: string | null;
};

export type TagCount = {
  tag: string;
  count: number;
};

export type CurrentUser = {
  id: string;
  email: string | null;
  username: string;
  avatarUrl: string | null;
  githubId: string | null;
};
