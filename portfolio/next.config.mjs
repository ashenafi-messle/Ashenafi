import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.resolve(__dirname, ".."),
  outputFileTracingIncludes: {
    "/api/chat": [
      "../shared/generated/prisma/**/*",
      "../node_modules/@prisma/client-runtime-utils/**/*",
    ],
  },
  outputFileTracingExcludes: {
    "/api/chat": ["../.env"],
  },
  experimental: {
    externalDir: true,
  },
  serverExternalPackages: ["pg", "@prisma/adapter-pg"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
