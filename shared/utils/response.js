import { NextResponse } from "next/server";
import { normalizeError } from "./errors.js";

export function jsonOk(data, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function jsonError(err) {
  const { status, message, code } = normalizeError(err);
  return NextResponse.json({ ok: false, error: message, code }, { status });
}
