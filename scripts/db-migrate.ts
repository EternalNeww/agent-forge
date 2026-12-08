import { spawnSync } from "child_process";
import { loadEnvFiles } from "../src/lib/db/load-env";

loadEnvFiles();

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL manquant. Renseignez .env.production.local ou exportez la variable.");
  process.exit(1);
}

const result = spawnSync("drizzle-kit", ["migrate"], { stdio: "inherit", env: process.env });
process.exit(result.status ?? 1);
