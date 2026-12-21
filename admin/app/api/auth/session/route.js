import { NextResponse } from "next/server";
import {
  verifyAdminSecret,
  createSessionCookieOptions,
  computeSessionCookieValue,
  hasValidAdminCookie,
  isValidOrigin,
  ADMIN_COOKIE_NAME,
} from "@shared/security/admin-auth";

export async function GET(request) {
  return NextResponse.json({
    authenticated: hasValidAdminCookie(request),
    secretConfigured: Boolean(process.env.ADMIN_ACCESS_SECRET),
  });
}

export async function POST(request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!process.env.ADMIN_ACCESS_SECRET) {
    return NextResponse.json(
      { error: "ADMIN_ACCESS_SECRET is not configured on the server." },
      { status: 503 }
    );
  }

  if (!verifyAdminSecret(body?.secret)) {
    return NextResponse.json({ error: "Invalid access secret." }, { status: 401 });
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set({
    ...createSessionCookieOptions(),
    value: computeSessionCookieValue(),
  });
  return response;
}

export async function DELETE(request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const response = NextResponse.json({ authenticated: false });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
