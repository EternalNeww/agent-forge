import { getAgentBySlug } from "@/lib/data";
import { frCount } from "@/lib/format";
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
  if (agent.copies > 0) stats.push(frCount(agent.copies, "copie", "copies"));
  if (agent.forks > 0) stats.push(frCount(agent.forks, "fork", "forks"));
  if (agent.likes > 0) stats.push(frCount(agent.likes, "j'aime", "j'aime"));
  const meta = stats.length > 0 ? `${author} · ${stats.join(" · ")}` : author;
  return renderOgImage({
    title: agent.name,
    subtitle: truncateOg(agent.shortDescription, 120),
    meta,
  });
}