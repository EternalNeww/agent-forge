import { getAgentBySlug } from "@/lib/data";
import { ogContentType, ogSize, renderOgImage, truncateOg } from "@/lib/og/image";

export const alt = "Fiche agent — AgenticsFoundry";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const agent = await getAgentBySlug(slug);
  if (!agent) {
    return renderOgImage({ title: "Agent introuvable" });
  }
  const author = `@${agent.author.username}`;
  const stats: string[] = [];
  if (agent.copies > 0) stats.push(`${agent.copies} copies`);
  if (agent.forks > 0) stats.push(`${agent.forks} forks`);
  if (agent.likes > 0) stats.push(`${agent.likes} likes`);
  const meta = stats.length > 0 ? `${author} · ${stats.join(" · ")}` : author;
  return renderOgImage({
    title: agent.name,
    subtitle: truncateOg(agent.shortDescription, 120),
    meta,
  });
}