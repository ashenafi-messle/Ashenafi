import { NextResponse } from "next/server";
import { hasValidAdminCookie, isValidOrigin } from "@shared/security/admin-auth";
import { processDocumentIngestion } from "@shared/ai";
import { jsonError } from "@shared/utils/response";

export async function POST(request, { params }) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  try {
    const { documentId } = await params;
    const result = await processDocumentIngestion(documentId, { force: true });
    return NextResponse.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
