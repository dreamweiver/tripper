// Applies backend/migrations/*.sql in order, skipping ones already recorded.
// Usage: pnpm --filter @tripper/backend migrate   (reads DATABASE_URL from backend/.env.local or the environment)
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

try {
  process.loadEnvFile(".env.local");
} catch {
  // rely on the real environment
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const sql = neon(url);
const dir = fileURLToPath(new URL("../migrations/", import.meta.url));

await sql`CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`;
const applied = new Set(
  (await sql`SELECT name FROM schema_migrations`).map((r) => (r as { name: string }).name),
);

const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
for (const file of files) {
  if (applied.has(file)) {
    console.log(`skip   ${file}`);
    continue;
  }
  const body = await readFile(`${dir}${file}`, "utf8");
  await sql.transaction((txn) => [
    txn.query(body),
    txn`INSERT INTO schema_migrations (name) VALUES (${file})`,
  ]);
  console.log(`apply  ${file}`);
}
console.log("Migrations up to date");
