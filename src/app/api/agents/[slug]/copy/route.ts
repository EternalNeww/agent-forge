import { NextResponse } from "next/server";
import { actorId } from "@/lib/actor";
import { recordCopy } from "@/lib/data";

const hits = new Map<string, number[]>();

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const recent = (hits.get(ip) ?? []).filter((time) => Date.now() - time < 60_000);
  if (recent.length >= 20) {
    return NextResponse.json({ ok: false, error: "Trop de copies. Réessayez dans une minute." }, { status: 429 });
  }
  recent.push(Date.now());
  hits.set(ip, recent);

  const actor = await actorId();
  const result = await recordCopy(slug, `${ip}:${actor}`);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
