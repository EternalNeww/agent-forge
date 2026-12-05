import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { recordCopy } from "@/lib/data";

const hits = new Map<string, number[]>();

function hashIp(ip: string) {
  const salt = process.env.AUTH_SECRET || "agent-forge-copy";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const ipHash = hashIp(ip);
  const recent = (hits.get(ipHash) ?? []).filter((time) => Date.now() - time < 60_000);
  if (recent.length >= 20) {
    return NextResponse.json({ ok: false, error: "Trop de copies. Réessayez dans une minute." }, { status: 429 });
  }
  recent.push(Date.now());
  hits.set(ipHash, recent);

  const result = await recordCopy(slug, ipHash);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
