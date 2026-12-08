import { NextResponse } from "next/server";
import { redactAccountIds } from "@/lib/account-privacy";
import { reviewAgentFile } from "@/lib/agent-file";
import { site } from "@/config/site";
import {
  createDraft,
  DRAFT_MAX_BYTES,
  formatDraftResponseText,
  missingFromReview,
  publishDraftUrl,
} from "@/lib/drafts";
import { hasDatabase } from "@/lib/db/client";
import { hashIp, requestIp, assertBodySize } from "@/lib/ip-hash";
import { consumeRateLimit } from "@/lib/rate-limit";

const DRAFT_LIMIT = 12;
const DRAFT_WINDOW_MS = 60 * 60 * 1000;

function draftsApiUrl() {
  return `${site.url.replace(/\/$/, "")}/api/drafts`;
}

async function readBody(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  if (type.includes("application/json")) {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return { error: "JSON illisible." as const };
    }
    const record = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
    const content = typeof record?.content === "string" ? record.content : "";
    if (!content) return { error: "Envoyez {\"content\": \"…\"} avec le fichier AGENT.md." as const };
    return { content };
  }
  const content = await request.text();
  if (!content.trim()) return { error: "Le fichier est vide." as const };
  return { content };
}

export async function POST(request: Request) {
  if (!hasDatabase()) {
    return NextResponse.json({ error: "PostgreSQL requis pour les brouillons." }, { status: 503 });
  }

  if (!assertBodySize(request, DRAFT_MAX_BYTES)) {
    return NextResponse.json({ error: `Corps trop lourd (max ${DRAFT_MAX_BYTES} octets).` }, { status: 413 });
  }

  const ipHash = hashIp(requestIp(request));
  const allowed = await consumeRateLimit({
    bucket: "draft:ip",
    key: ipHash,
    limit: DRAFT_LIMIT,
    windowMs: DRAFT_WINDOW_MS,
  });
  if (!allowed) {
    return NextResponse.json({ error: "Trop de brouillons envoyés. Réessayez dans une heure." }, { status: 429 });
  }

  const body = await readBody(request);
  if ("error" in body) {
    return NextResponse.json({ error: body.error }, { status: 400 });
  }

  const raw = body.content;
  if (raw.length > DRAFT_MAX_BYTES) {
    return NextResponse.json({ error: `Fichier trop lourd (max ${DRAFT_MAX_BYTES} octets).` }, { status: 400 });
  }

  const content = redactAccountIds(raw).trim();
  if (!content) {
    return NextResponse.json({ error: "Le fichier est vide." }, { status: 400 });
  }

  const review = await reviewAgentFile(content);
  if (!review.file) {
    return NextResponse.json(
      {
        error: review.errors[0]?.message ?? "Fichier illisible.",
        missing: missingFromReview(review),
        score: review.score,
      },
      { status: 400 },
    );
  }

  const id = await createDraft(content, ipHash);
  if (!id) {
    return NextResponse.json({ error: "Impossible d'enregistrer le brouillon." }, { status: 503 });
  }

  const url = publishDraftUrl(id);
  const missing = missingFromReview(review);
  const text = formatDraftResponseText(review, url);
  const payload = { url, score: review.score, missing, text, api: draftsApiUrl() };

  const accept = request.headers.get("accept") ?? "";
  if (accept.includes("text/plain") && !accept.includes("application/json")) {
    return new NextResponse(text, {
      status: 201,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return NextResponse.json(payload, { status: 201 });
}