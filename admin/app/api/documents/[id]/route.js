import { NextResponse } from "next/server";
import { hasValidAdminCookie, isValidOrigin } from "@shared/security/admin-auth";
import {
  getDocumentById,
  updateDocument,
  setDocumentPublication,
  deleteDocument,
} from "@shared/knowledge/document.service";
import { documentUpdateSchema } from "@shared/security/validation";
import { jsonError } from "@shared/utils/response";
import { processDocumentIngestion } from "@shared/ai";

export async function GET(request, { params }) {
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  try {
    const { id } = await params;
    const document = await getDocumentById(id);
    if (!document) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }
    return NextResponse.json({ document });
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(request, { params }) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  try {
    const { id } = await params;
    const body = await request.json();

    if (typeof body?.action === "string") {
      if (body.action === "publish") {
        const doc = await setDocumentPublication(id, true);
        return NextResponse.json({ document: doc });
      }
      if (body.action === "unpublish") {
        const doc = await setDocumentPublication(id, false);
        return NextResponse.json({ document: doc });
      }
      if (body.action === "approve") {
        const doc = await updateDocument(id, { status: "APPROVED", isPublished: false });
        return NextResponse.json({ document: doc });
      }
      if (body.action === "archive") {
        const doc = await updateDocument(id, { status: "ARCHIVED", isPublished: false });
        return NextResponse.json({ document: doc });
      }
    }

    const parsed = documentUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const doc = await updateDocument(id, parsed.data);
    if (Object.prototype.hasOwnProperty.call(parsed.data, "extractedText")) {
      try {
        await processDocumentIngestion(id, { force: true });
      } catch (ingestionError) {
        console.error("[document reprocess]", ingestionError?.message || "Ingestion failed.");
      }
    }
    return NextResponse.json({ document: doc });
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request, { params }) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  try {
    const { id } = await params;
    await deleteDocument(id);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
