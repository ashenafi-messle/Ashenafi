import "server-only";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

if (process.env.NODE_ENV !== "production" && !process.env.DATABASE_URL) {
  require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });
}

let prismaInstance = null;

/**
 * Shared Prisma 7 singleton using the PostgreSQL driver adapter (`@prisma/adapter-pg`).
 * Safe for Next.js dev hot reload and serverless deployments.
 */
export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return null;
  }

  const globalForPrisma = globalThis;
  if (globalForPrisma.__ashenafiPrisma) {
    return globalForPrisma.__ashenafiPrisma;
  }

  if (!prismaInstance) {
    const prismaPath = path.resolve(__dirname, "../generated/prisma/index.js");
    const { PrismaClient } = require(prismaPath);
    const pool = new Pool({
      connectionString,
      ssl: connectionString.includes("sslmode=require")
        ? { rejectUnauthorized: false }
        : undefined,
    });
    const adapter = new PrismaPg(pool);
    prismaInstance = new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.__ashenafiPrisma = prismaInstance;
    }
  }

  return prismaInstance;
}

export const prisma = new Proxy(
  {},
  {
    get(_target, prop) {
      const db = getDb();
      if (!db) {
        throw new Error("DATABASE_URL is not configured on the server.");
      }
      const value = db[prop];
      return typeof value === "function" ? value.bind(db) : value;
    },
  }
);
