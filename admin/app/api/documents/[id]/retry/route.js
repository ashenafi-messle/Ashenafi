import { NextResponse } from "next/server";
import { hasValidAdminCookie, isValidOrigin } from "@shared/security/admin-auth";
import { getDb } from "@shared/db/client";
import { processDocumentIngestion } from "@shared/ai";

export async function POST(request, { params }) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const existing = await db.knowledgeDocument.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }
  if (existing.status === "ARCHIVED") {
    return NextResponse.json({ error: "Archived documents cannot be retried." }, { status: 400 });
  }

  try {
    const result = await processDocumentIngestion(id, { force: true });
    const updated = await db.knowledgeDocument.findUnique({
      where: { id },
      include: { _count: { select: { chunks: true } } },
    });
    return NextResponse.json({ ok: true, result, document: updated });
  } catch (error) {
    const updated = await db.knowledgeDocument.findUnique({ where: { id } });
    return NextResponse.json(
      {
        ok: false,
        error: error?.message || "Retry processing failed.",
        document: updated,
      },
      { status: 422 }
    );
  }
}
