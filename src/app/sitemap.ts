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
    { url: absoluteUrl("/format"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/mentions-legales"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/confidentialite"), changeFrequency: "yearly", priority: 0.2 },
  ];
  const agentRoutes: MetadataRoute.Sitemap = agents.map((agent) => ({
    url: absoluteUrl(`/agents/${agent.slug}`),
    lastModified: new Date(agent.updatedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));
  const profileRoutes: MetadataRoute.Sitemap = [...new Set(agents.map((agent) => agent.author.username))].map((username) => ({
    url: absoluteUrl(`/u/${username}`),
    changeFrequency: "weekly",
    priority: 0.4,
  }));
  return [...staticRoutes, ...agentRoutes, ...profileRoutes];
}