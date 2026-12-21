import { NextResponse } from "next/server";
import { hasValidAdminCookie, isValidOrigin } from "@shared/security/admin-auth";
import { validateUploadFile } from "@shared/documents/pipeline";
import { getDb } from "@shared/db/client";
import { extractDocumentText } from "@shared/documents/pipeline";
import { processDocumentIngestion } from "@shared/ai";

export async function GET(request) {
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({
      documents: [],
      stats: {
        total: 0,
        published: 0,
        needsReview: 0,
        processing: 0,
        failed: 0,
        chunks: 0,
      },
      databaseConfigured: false,
    });
  }

  const documents = await db.knowledgeDocument.findMany({
    orderBy: { updatedAt: "desc" },
    take: 50,
    include: { category: true, tags: { include: { tag: true } } },
  });
  const chunks = await db.knowledgeChunk.count();

  return NextResponse.json({
    documents,
    stats: {
      total: documents.length,
      published: documents.filter((d) => d.status === "PUBLISHED").length,
      needsReview: documents.filter((d) => d.status === "NEEDS_REVIEW").length,
      processing: documents.filter((d) => d.status === "PROCESSING").length,
      failed: documents.filter((d) => d.status === "FAILED").length,
      chunks,
    },
    databaseConfigured: true,
  });
}

export async function POST(request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  const validation = validateUploadFile({
    name: file.name,
    mimeType: file.type,
    size: file.size,
  });
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json(
      {
        error:
          "DATABASE_URL is not configured yet. Connect Neon PostgreSQL to persist uploaded documents.",
      },
      { status: 503 }
    );
  }

  const title = String(formData.get("title") || file.name).trim();
  const description = String(formData.get("description") || "").trim();

  let extractedText = "";
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    extractedText = await extractDocumentText({
      buffer,
      mimeType: file.type,
      fileName: file.name,
    });
  } catch (error) {
    // The document is created below so the extraction failure remains retryable.
  }

  const doc = await db.knowledgeDocument.create({
    data: {
      title,
      description,
      sourceType: "FILE",
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      fileSize: file.size,
      extractedText: extractedText || null,
      status: extractedText ? "UPLOADED" : "FAILED",
      processingError: extractedText ? null : "Unable to extract document text.",
      isPublished: false,
    },
  });

  if (extractedText) {
    try {
      await processDocumentIngestion(doc.id);
    } catch (ingestionError) {
      console.error("[upload ingestion]", ingestionError?.message || "Ingestion failed.");
    }
  }

  return NextResponse.json({ document: doc }, { status: 201 });
}
