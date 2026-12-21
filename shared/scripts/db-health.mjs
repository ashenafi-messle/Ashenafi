import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!connectionString) {
  console.error("ERROR: DATABASE_URL / DIRECT_URL is missing in root .env");
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString,
  ssl: connectionString.includes("sslmode=require")
    ? { rejectUnauthorized: false }
    : undefined,
});

try {
  const versionRes = await pool.query("SELECT version()");
  console.log("PostgreSQL connected:", versionRes.rows[0].version.split(" ").slice(0, 2).join(" "));

  const extRes = await pool.query(
    "SELECT extname, extversion FROM pg_extension WHERE extname = 'vector'"
  );
  console.log(
    "pgvector extension:",
    extRes.rows.length ? `installed (${extRes.rows[0].extversion})` : "NOT installed"
  );

  const tablesRes = await pool.query(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`
  );
  console.log("Public tables:", tablesRes.rows.map((r) => r.tablename).join(", ") || "(none)");
} catch (err) {
  console.error("DB health check failed:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
