import { NextResponse } from "next/server";
import { hasValidAdminCookie, isValidOrigin } from "@shared/security/admin-auth";
import { runBackfill } from "@shared/ai";
import { jsonError } from "@shared/utils/response";

export async function POST(request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => ({}));
    const result = await runBackfill({
      limit: Number(body?.limit) || 25,
      force: body?.force === true,
    });
    return NextResponse.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
