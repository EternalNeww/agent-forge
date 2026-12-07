import { NextResponse } from "next/server";
import { redactAccountIds } from "@/lib/account-privacy";
import { recordCopy } from "@/lib/data";
import { hashIp, requestIp } from "@/lib/ip-hash";

const hits = new Map<string, number[]>();

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const ipHash = hashIp(requestIp(request));
  const recent = (hits.get(ipHash) ?? []).filter((time) => Date.now() - time < 60_000);
  if (recent.length >= 20) {
    return NextResponse.json({ ok: false, error: "Trop de copies. Réessayez dans une minute." }, { status: 429 });
  }
  recent.push(Date.now());
  hits.set(ipHash, recent);

  const result = await recordCopy(slug, ipHash);
  if (result.ok && result.content) {
    return NextResponse.json({ ...result, content: redactAccountIds(result.content) }, { status: 200 });
  }
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
