import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { reportAgent } from "@/lib/data";
import { hasDatabase } from "@/lib/db/client";
import { hashIp, requestIp, assertBodySize } from "@/lib/ip-hash";
import { consumeRateLimit } from "@/lib/rate-limit";

const REPORT_BODY_MAX = 4096;

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!assertBodySize(request, REPORT_BODY_MAX)) {
    return NextResponse.json({ ok: false, error: "Message trop long." }, { status: 413 });
  }
  const raw = await request.text();
  if (raw.length > REPORT_BODY_MAX) {
    return NextResponse.json({ ok: false, error: "Message trop long." }, { status: 413 });
  }
  let body: { reason?: string } | null = null;
  try {
    body = JSON.parse(raw || "{}") as { reason?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "JSON illisible." }, { status: 400 });
  }
  const reason = body?.reason?.trim() ?? "";
  if (reason.length < 4) {
    return NextResponse.json({ ok: false, error: "Décrivez le problème en quelques mots." }, { status: 400 });
  }
  if (hasDatabase()) {
    const ipHash = hashIp(requestIp(request));
    const allowed = await consumeRateLimit({
      bucket: "report:ip",
      key: ipHash,
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });
    if (!allowed) {
      return NextResponse.json({ ok: false, error: "Trop de signalements. Réessayez dans une heure." }, { status: 429 });
    }
    const user = await getCurrentUser();
    if (!user?.id) {
      return NextResponse.json({ ok: false, error: "Connectez-vous pour signaler un agent." }, { status: 401 });
    }
    const result = await reportAgent(slug, reason, user.id);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }
  const result = await reportAgent(slug, reason);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
