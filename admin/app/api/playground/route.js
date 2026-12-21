import { NextResponse } from "next/server";
import { hasValidAdminCookie, isValidOrigin } from "@shared/security/admin-auth";
import { generateAssistantResponse } from "@shared/ai/rag-engine";

export async function POST(request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const message = String(body?.message || "").trim();
  if (!message) {
    return NextResponse.json({ error: "Please enter a test question." }, { status: 400 });
  }

  try {
    const result = await generateAssistantResponse({
      message,
      includeUnpublished: Boolean(body?.includeUnpublished),
      limit: Number(body?.limit) || 6,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Playground request failed." },
      { status: err?.status || 502 }
    );
  }
}
