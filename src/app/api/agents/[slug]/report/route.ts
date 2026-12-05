import { NextResponse } from "next/server";
import { reportAgent } from "@/lib/data";

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const body = (await request.json().catch(() => null)) as { reason?: string } | null;
  const reason = body?.reason?.trim() ?? "";
  if (reason.length < 4) {
    return NextResponse.json({ ok: false, error: "Décrivez le problème en quelques mots." }, { status: 400 });
  }
  const result = await reportAgent(slug, reason);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
