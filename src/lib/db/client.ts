import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@/lib/db/schema";

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

let pool: pg.Pool | null = null;
let database: NodePgDatabase<typeof schema> | null = null;

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!database) {
    pool = new pg.Pool({ connectionString: url });
    database = drizzle(pool, { schema });
  }
  return database;
}
