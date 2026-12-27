import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { neon } from "@neondatabase/serverless";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, ".env.local") });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured");
}

const sql = neon(process.env.DATABASE_URL);
const rows = await sql`
  select table_name
  from information_schema.tables
  where table_schema = 'public'
  order by table_name
`;
const tables = new Set(rows.map((row) => row.table_name));
const requiredTables = ["admins", "audit_logs", "products", "tenants", "tryon_sessions"];
const missingTables = requiredTables.filter((name) => !tables.has(name));
if (missingTables.length > 0) {
  throw new Error(`Missing Neon tables: ${missingTables.join(", ")}. Run npm run db:migrate.`);
}
console.log(`Neon connection: OK`);
console.log(`Required tables: ${requiredTables.join(", ")}`);
