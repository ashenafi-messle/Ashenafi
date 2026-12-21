import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { defineConfig } from "prisma/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load environment variables from the monorepo root .env
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

export default defineConfig({
  schema: path.resolve(__dirname, "schema.prisma"),
  migrations: {
    path: path.resolve(__dirname, "migrations"),
  },
  datasource: {
    // Prefer direct (non-pooled) URL for migrations when provided
    url: process.env.DIRECT_URL || process.env.DATABASE_URL,
  },
});
