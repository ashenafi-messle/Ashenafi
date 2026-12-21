import { NextResponse } from "next/server";
import { hasValidAdminCookie, isValidOrigin } from "@shared/security/admin-auth";
import { getDb } from "@shared/db/client";
import { categoryInputSchema, toSlug } from "@shared/security/validation";
import { jsonError } from "@shared/utils/response";

export async function GET(request) {
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const db = getDb();
  if (!db) {
    return NextResponse.json({ categories: [], databaseConfigured: false });
  }
  const categories = await db.knowledgeCategory.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { documents: true } } },
  });
  return NextResponse.json({ categories, databaseConfigured: true });
}

export async function POST(request) {
  if (!isValidOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = categoryInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data." },
        { status: 400 }
      );
    }
    const db = getDb();
    if (!db) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }
    const category = await db.knowledgeCategory.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug || toSlug(parsed.data.name),
        description: parsed.data.description || null,
      },
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
