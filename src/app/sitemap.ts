import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { listAgents } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const agents = await listAgents();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/agents"), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/classement"), changeFrequency: "daily", priority: 0.7 },
  ];
  const agentRoutes: MetadataRoute.Sitemap = agents.map((agent) => ({
    url: absoluteUrl(`/agents/${agent.slug}`),
    lastModified: new Date(agent.updatedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));
  return [...staticRoutes, ...agentRoutes];
}