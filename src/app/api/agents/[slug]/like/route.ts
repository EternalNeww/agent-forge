import { NextResponse } from "next/server";
import { actorId } from "@/lib/actor";
import { getCurrentUser } from "@/lib/auth/current-user";
import { toggleLike } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function POST(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (isSupabaseConfigured()) {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "Connectez-vous pour aimer un agent." }, { status: 401 });
    }
    const result = await toggleLike(slug, user.id);
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  const actor = await actorId();
  const result = await toggleLike(slug, actor);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
