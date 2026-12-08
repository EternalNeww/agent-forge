import { NextResponse } from "next/server";
import { redactAccountIds } from "@/lib/account-privacy";
import { recordCopy } from "@/lib/data";
import { hashIp, requestIp } from "@/lib/ip-hash";
import { consumeRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const ipHash = hashIp(requestIp(request));
  const allowed = await consumeRateLimit({
    bucket: "copy:ip",
    key: ipHash,
    limit: 60,
    windowMs: 60 * 60 * 1000,
  });
  if (!allowed) {
    return NextResponse.json({ ok: false, error: "Trop de copies. Réessayez plus tard." }, { status: 429 });
  }

  const result = await recordCopy(slug, ipHash, true);
  if (result.ok && result.content) {
    return NextResponse.json({ ...result, content: redactAccountIds(result.content) }, { status: 200 });
  }
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
