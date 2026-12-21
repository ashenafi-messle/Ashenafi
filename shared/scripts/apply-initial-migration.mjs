import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const migrationName = "20261219000000_init_knowledge_platform";
const sqlPath = path.resolve(
  __dirname,
  `../prisma/migrations/${migrationName}/migration.sql`
);
const sql = fs.readFileSync(sqlPath, "utf8").replace(/^\uFEFF/, "");
const checksum = crypto.createHash("sha256").update(sql).digest("hex");

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
const pool = new pg.Pool({
  connectionString,
  ssl: connectionString?.includes("sslmode=require")
    ? { rejectUnauthorized: false }
    : undefined,
});

try {
  await pool.query("BEGIN");
  await pool.query(sql);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
      "id" VARCHAR(36) PRIMARY KEY NOT NULL,
      "checksum" VARCHAR(64) NOT NULL,
      "finished_at" TIMESTAMPTZ,
      "migration_name" VARCHAR(255) NOT NULL,
      "logs" TEXT,
      "rolled_back_at" TIMESTAMPTZ,
      "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
      "applied_steps_count" INTEGER NOT NULL DEFAULT 0
    );
  `);
  await pool.query(
    `INSERT INTO "_prisma_migrations" ("id","checksum","finished_at","migration_name","applied_steps_count")
     VALUES ($1,$2,now(),$3,1) ON CONFLICT DO NOTHING`,
    [crypto.randomUUID(), checksum, migrationName]
  );
  await pool.query("COMMIT");
  console.log(`Applied migration: ${migrationName}`);
} catch (err) {
  await pool.query("ROLLBACK").catch(() => {});
  console.error("Migration failed:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
