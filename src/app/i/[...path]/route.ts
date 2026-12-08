import { getAgentBySlug, recordCopy } from "@/lib/data";
import { hashIp, requestIp } from "@/lib/ip-hash";
import { documentCache, installDocument, installJson } from "@/lib/share-doc";

export const dynamic = "force-dynamic";

function plain(body: string, status = 200) {
  return new Response(body, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const raw = path.join("/");
  const asJson = raw.endsWith(".json");
  const slug = asJson ? raw.slice(0, -".json".length) : raw;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return plain("Build introuvable.\n", 404);

  const agent = await getAgentBySlug(slug);
  if (!agent) {
    if (asJson) {
      return Response.json({ error: "not_found" }, { status: 404 });
    }
    return plain("Build introuvable.\n", 404);
  }

  await recordCopy(slug, hashIp(requestIp(request)), true);

  if (asJson) {
    return new Response(JSON.stringify(installJson(agent)), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": documentCache,
      },
    });
  }

  return new Response(installDocument(agent), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": documentCache,
    },
  });
}
