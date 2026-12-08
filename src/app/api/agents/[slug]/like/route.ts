import { NextResponse } from "next/server";
import { actorId } from "@/lib/actor";
import { getCurrentUser } from "@/lib/auth/current-user";
import { toggleLike } from "@/lib/data";
import { hasDatabase } from "@/lib/db/client";
import { consumeRateLimit } from "@/lib/rate-limit";

export async function POST(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (hasDatabase()) {
    const user = await getCurrentUser();
    if (!user?.id) {
      return NextResponse.json({ ok: false, error: "Connectez-vous pour aimer un agent." }, { status: 401 });
    }
    const allowed = await consumeRateLimit({
      bucket: "like:user",
      key: user.id,
      limit: 120,
      windowMs: 60 * 60 * 1000,
    });
    if (!allowed) {
      return NextResponse.json({ ok: false, error: "Trop de likes. Réessayez plus tard." }, { status: 429 });
    }
    const result = await toggleLike(slug, user.id);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  const actor = await actorId();
  const result = await toggleLike(slug, actor);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
