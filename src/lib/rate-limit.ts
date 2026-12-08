import { sql } from "drizzle-orm";
import { getDb, hasDatabase } from "@/lib/db/client";

const memory = new Map<string, number[]>();

export type RateLimitSpec = {
  bucket: string;
  key: string;
  limit: number;
  windowMs: number;
};

function memoryConsume({ bucket, key, limit, windowMs }: RateLimitSpec) {
  const mapKey = `${bucket}:${key}`;
  const now = Date.now();
  const recent = (memory.get(mapKey) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) return false;
  recent.push(now);
  memory.set(mapKey, recent);
  return true;
}

export async function consumeRateLimit(spec: RateLimitSpec): Promise<boolean> {
  if (!hasDatabase()) return memoryConsume(spec);
  const db = getDb();
  if (!db) return memoryConsume(spec);

  const windowStart = new Date(Math.floor(Date.now() / spec.windowMs) * spec.windowMs);
  const result = await db.execute<{ hits: number }>(sql`
    INSERT INTO rate_limits (bucket, actor_key, window_start, hits)
    VALUES (${spec.bucket}, ${spec.key}, ${windowStart}, 1)
    ON CONFLICT (bucket, actor_key, window_start)
    DO UPDATE SET hits = rate_limits.hits + 1
  RETURNING hits
  `);
  const hits = Number(result.rows[0]?.hits ?? 0);
  return hits <= spec.limit;
}