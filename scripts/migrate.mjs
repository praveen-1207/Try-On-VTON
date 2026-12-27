import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { neon } from "@neondatabase/serverless";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, ".env.local") });
dotenv.config({ path: path.join(root, ".env") });

const connectionString =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Set DATABASE_URL_UNPOOLED or DATABASE_URL in the root .env.local.");
}

if (
  process.env.DATABASE_URL_UNPOOLED &&
  new URL(process.env.DATABASE_URL_UNPOOLED).hostname.includes("-pooler")
) {
  throw new Error("DATABASE_URL_UNPOOLED must use the direct Neon endpoint (not -pooler).");
}

const sql = neon(connectionString);
await sql`
  create table if not exists public.schema_migrations (
    name text primary key,
    applied_at timestamptz not null default now()
  )
`;
const directory = path.join(root, "migrations");
const migrations = fs
  .readdirSync(directory)
  .filter((name) => /^\d+_.+\.sql$/.test(name))
  .sort();
const appliedRows = await sql`
  select name from public.schema_migrations
`;
const applied = new Set(appliedRows.map((row) => row.name));

for (const migrationName of migrations) {
  if (applied.has(migrationName)) {
    console.log(`Skipped ${migrationName} (already applied)`);
    continue;
  }

  const contents = fs.readFileSync(path.join(directory, migrationName), "utf8");
  const statements = contents
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await sql.query(statement, []);
  }
  await sql`
    insert into public.schema_migrations (name)
    values (${migrationName})
  `;
  console.log(`Applied ${migrationName}`);
}

console.log("Neon migration check complete.");
