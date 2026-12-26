import { NextResponse } from "next/server";
import { hasValidAdminCookie, isValidOrigin } from "@shared/security/admin-auth";
import { validateManualEntry, prepareManualKnowledge } from "@shared/documents/pipeline";
import { getDb } from "@shared/db/client";
import { jsonError } from "@shared/utils/response";
import { processDocumentIngestion } from "@shared/ai";

export async function POST(request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized. Please unlock your admin session first." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const validation = validateManualEntry(body || {});
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const prepared = prepareManualKnowledge(body);
  const targetStatus = body?.saveAsDraft ? "UPLOADED" : "NEEDS_REVIEW";

  try {
    const db = getDb();
    if (!db) {
      return NextResponse.json(
        {
          error:
            "DATABASE_URL is not configured yet. Connect Neon PostgreSQL to persist manual entries.",
        },
        { status: 503 }
      );
    }

    const doc = await db.knowledgeDocument.create({
      data: {
        title: prepared.title,
        description: prepared.description,
        sourceType: "MANUAL",
        sourceReference: prepared.sourceReference,
        categoryId: body?.categoryId || null,
        extractedText: prepared.extractedText,
        status: targetStatus,
        isPublished: false,
        version: 1,
        chunks: {
          create: prepared.chunks.map((c) => ({
            chunkIndex: c.chunkIndex,
            content: c.content,
            tokenCount: c.tokenCount,
          })),
        },
      },
      include: { chunks: { select: { id: true, chunkIndex: true } } },
    });

    await db.knowledgeActivityLog
      .create({
        data: {
          action: "MANUAL_ENTRY_CREATED",
          entityType: "KnowledgeDocument",
          entityId: doc.id,
          summary: `Created manual knowledge entry "${doc.title}" (${doc.chunks.length} chunks)`,
        },
      })
      .catch(() => {});

    let ingestionErrorMessage = null;
    try {
      await processDocumentIngestion(doc.id);
    } catch (ingestionError) {
      ingestionErrorMessage = ingestionError?.message || "Ingestion failed.";
      console.error("[manual ingestion]", ingestionErrorMessage);
    }

    const finalDoc = await db.knowledgeDocument.findUnique({
      where: { id: doc.id },
      include: { chunks: { select: { id: true, chunkIndex: true } } },
    });

    return NextResponse.json(
      {
        document: finalDoc || doc,
        ingestionError: ingestionErrorMessage,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/documents/manual]", err);
    return jsonError(err);
  }
}
