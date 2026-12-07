import { redactAccountIds } from "@/lib/account-privacy";
import { getAgentBySlug } from "@/lib/data";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const agent = await getAgentBySlug(slug);
  if (!agent) return new Response("Introuvable", { status: 404 });
  return new Response(redactAccountIds(agent.content), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${agent.slug}.AGENT.md"`,
      "X-Content-Hash": agent.contentHash,
    },
  });
}
