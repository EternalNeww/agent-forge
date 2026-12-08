import { getAgentBySlug, recordCopy } from "@/lib/data";
import { hashIp, requestIp } from "@/lib/ip-hash";
import { documentCache, installJson } from "@/lib/share-doc";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
  const agent = await getAgentBySlug(slug);
  if (!agent) return Response.json({ error: "not_found" }, { status: 404 });
  await recordCopy(slug, hashIp(requestIp(request)), true);
  return new Response(JSON.stringify(installJson(agent)), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": documentCache,
    },
  });
}
