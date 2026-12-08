import { randomBytes } from "crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import type { FileReview } from "@/lib/build-spec";
import { site } from "@/config/site";
import { getDb } from "@/lib/db/client";
import { drafts } from "@/lib/db/schema";

export const DRAFT_MAX_BYTES = 200_000;
export const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function publishDraftPath(id: string) {
  return `/publish/d/${id}`;
}

export function publishDraftUrl(id: string) {
  return `${site.url.replace(/\/$/, "")}${publishDraftPath(id)}`;
}

export function missingFromReview(review: Pick<FileReview, "checklist" | "errors" | "blocked">) {
  const missing = review.checklist.filter((item) => !item.ok).map((item) => item.label);
  for (const issue of review.errors) missing.push(issue.message);
  for (const issue of review.blocked) missing.push(issue);
  return missing;
}

export function formatDraftResponseText(review: FileReview, url: string) {
  const missing = missingFromReview(review);
  const lines = [
    `Ouvre ce lien pour prévisualiser et publier (connexion GitHub requise) :`,
    url,
    ``,
    `Score : ${review.score}/100`,
  ];
  if (missing.length) {
    lines.push(`Manques :`, ...missing.map((item) => `- ${item}`));
  } else {
    lines.push(`La fiche est complète côté validateur. Tu peux publier après connexion.`);
  }
  return lines.join("\n");
}

export async function createDraft(content: string, ipHash: string | null) {
  const db = getDb();
  if (!db) return null;
  const id = randomBytes(24).toString("base64url");
  const expiresAt = new Date(Date.now() + DRAFT_TTL_MS);
  await db.insert(drafts).values({ id, content, expiresAt, ipHash });
  return id;
}

export type DraftLoad =
  | { status: "missing" }
  | { status: "expired" }
  | { status: "ok"; content: string; claimed: boolean };

export async function loadDraft(id: string): Promise<DraftLoad> {
  const db = getDb();
  if (!db || !/^[A-Za-z0-9_-]{20,48}$/.test(id)) return { status: "missing" };
  const rows = await db.select().from(drafts).where(eq(drafts.id, id)).limit(1);
  const row = rows[0];
  if (!row) return { status: "missing" };
  if (row.expiresAt.getTime() < Date.now()) return { status: "expired" };
  return { status: "ok", content: row.content, claimed: Boolean(row.claimedAt) };
}

export async function claimDraft(id: string, userId: string) {
  const db = getDb();
  if (!db) return;
  await db
    .update(drafts)
    .set({ claimedAt: new Date(), claimedBy: userId })
    .where(and(eq(drafts.id, id), isNull(drafts.claimedAt), gt(drafts.expiresAt, new Date())));
}