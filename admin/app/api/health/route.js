import { NextResponse } from "next/server";
import { hasValidAdminCookie } from "@shared/security/admin-auth";

export async function GET(request) {
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  return NextResponse.json({
    status: "ok",
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    groqConfigured: Boolean(process.env.GROQ_API_KEY),
    embeddingConfigured: Boolean(process.env.EMBEDDING_API_KEY && process.env.EMBEDDING_API_URL),
    storageConfigured: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY),
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
  });
}
