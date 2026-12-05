import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { reportAgent } from "@/lib/data";
import { hasDatabase } from "@/lib/db/client";

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const body = (await request.json().catch(() => null)) as { reason?: string } | null;
  const reason = body?.reason?.trim() ?? "";
  if (reason.length < 4) {
    return NextResponse.json({ ok: false, error: "Décrivez le problème en quelques mots." }, { status: 400 });
  }
  if (hasDatabase()) {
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
