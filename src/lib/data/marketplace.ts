import { createHash } from "crypto";
import { readFileSync, statSync } from "fs";
import path from "path";
import { redactAccountIds } from "@/lib/account-privacy";
import { flattenModels, flattenTools, parseBuild } from "@/lib/build-spec";
import type { Agent, Profile } from "@/lib/data/types";

export type CatalogAuthor = Profile & { name: string | null };

type IndexBuild = {
  id: string;
  slug: string;
  authorId: string;
  top10: boolean;
  rank: number;
  file: string;
};

export function loadMarketplace() {
  const root = path.join(process.cwd(), "data/marketplace-builds");
  const authors = JSON.parse(readFileSync(path.join(root, "authors.json"), "utf8")) as CatalogAuthor[];
  const index = JSON.parse(readFileSync(path.join(root, "index.json"), "utf8")) as { builds: IndexBuild[] };
  const byId = new Map(authors.map((author) => [author.id, author]));
  const items = index.builds.map((entry) => {
    const filePath = path.join(process.cwd(), "data/marketplace-builds/builds", `${entry.slug}.md`);
    const content = redactAccountIds(readFileSync(filePath, "utf8"));
    const parsed = parseBuild(content);
    if (!parsed.file || parsed.errors.length) {
      throw new Error(`${entry.slug}: ${parsed.errors.map((issue) => issue.message).join(" | ")}`);
    }
    const author = byId.get(entry.authorId);
    if (!author) throw new Error(`Auteur introuvable pour ${entry.slug}`);
    return {
      entry,
      content,
      file: parsed.file,
      author,
      updatedAt: statSync(filePath).mtime.toISOString(),
    };
  });
  const top10 = index.builds
    .filter((build) => build.top10)
    .sort((a, b) => a.rank - b.rank)
    .map((build) => build.slug);
  return { authors, items, top10 };
}

export function agentFromCatalog(item: ReturnType<typeof loadMarketplace>["items"][number]): Agent {
  const file = item.file;
  return {
    id: item.entry.id,
    slug: file.slug,
    name: file.name,
    shortDescription: file.summary,
    longDescription: file.agents.map((agent) => agent.instructions).join("\n\n"),
    useCase: file.summary,
    models: flattenModels(file),
    tools: flattenTools(file),
    configUrl: null,
    authorId: item.author.id,
    author: {
      id: item.author.id,
      username: item.author.username,
      avatarUrl: item.author.avatarUrl,
      githubId: item.author.githubId,
    },
    tags: file.tags,
    stars: 0,
    forks: 0,
    views: 0,
    copies: 0,
    likes: 0,
    version: file.version,
    parentId: null,
    parentSlug: null,
    parentName: null,
    createdAt: item.updatedAt,
    updatedAt: item.updatedAt,
    content: item.content,
    contentHash: createHash("sha256").update(item.content).digest("hex"),
    license: file.license,
    verified: !file.partial && file.score === 100,
    suspicious: false,
    build: file,
  };
}

export function marketplaceTopSlugs() {
  return loadMarketplace().top10;
}
