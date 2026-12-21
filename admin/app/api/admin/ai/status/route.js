import { NextResponse } from "next/server";
import { hasValidAdminCookie, isValidOrigin } from "@shared/security/admin-auth";
import { getDb } from "@shared/db/client";
import { getEmbeddingProviderConfig } from "@shared/ai/embedding-provider";

export async function GET(request) {
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ databaseConfigured: false });
  }
  const [documents, chunks, failedJobs, pendingJobs] = await Promise.all([
    db.knowledgeDocument.count(),
    db.knowledgeChunk.count(),
    db.documentProcessingJob.count({ where: { status: "FAILED" } }),
    db.documentProcessingJob.count({ where: { status: "PROCESSING" } }),
  ]);
  const embeddedChunks = await db.$queryRaw`
    SELECT COUNT(*)::int AS count FROM "KnowledgeChunk" WHERE embedding IS NOT NULL
  `;
  let embedding = null;
  let embeddingConfigured = false;
  try {
    embedding = getEmbeddingProviderConfig();
    embeddingConfigured = Boolean(embedding.apiKey) && embedding.dimensions === 1536;
    if (embedding.provider === "google" && embedding.model !== "gemini-embedding-001") {
      embeddingConfigured = false;
    }
  } catch {
    embeddingConfigured = false;
  }

  return NextResponse.json({
    groq: {
      configured: Boolean(process.env.GROQ_API_KEY?.trim()),
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    },
    embedding: {
      configured: embeddingConfigured,
      model: embedding?.model || null,
      dimensions: embedding?.dimensions || null,
      provider: embedding?.provider === "google"
        ? "Google Gemini"
        : embedding?.apiUrl?.includes("openai.com")
          ? "OpenAI"
          : "Custom compatible",
    },
    databaseConfigured: true,
    documents,
    chunks,
    embeddedChunks: Number(embeddedChunks?.[0]?.count || 0),
    failedJobs,
    pendingJobs,
  });
}
