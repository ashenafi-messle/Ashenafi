import crypto from "crypto";

export const ADMIN_COOKIE_NAME = "ashenafi_admin_session";

function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

/**
 * Verifies the server-side ADMIN_ACCESS_SECRET using constant-time comparison.
 */
export function verifyAdminSecret(candidate) {
  const expected = process.env.ADMIN_ACCESS_SECRET;
  if (!expected || !candidate) return false;
  const a = Buffer.from(hashToken(expected));
  const b = Buffer.from(hashToken(candidate));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function createSessionCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12, // 12 hours
  };
}

/**
 * Enforces origin / CSRF check on mutating requests.
 */
export function isValidOrigin(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return true; // same-origin non-browser or server call
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function hasValidAdminCookie(request) {
  const expected = process.env.ADMIN_ACCESS_SECRET;
  if (!expected) return false;
  const cookieValue = request.cookies?.get(ADMIN_COOKIE_NAME)?.value;
  if (!cookieValue) return false;
  const expectedHash = hashToken(expected);
  const a = Buffer.from(expectedHash);
  const b = Buffer.from(cookieValue);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function computeSessionCookieValue() {
  return hashToken(process.env.ADMIN_ACCESS_SECRET || "");
}
