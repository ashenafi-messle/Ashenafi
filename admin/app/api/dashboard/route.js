import { NextResponse } from "next/server";
import { hasValidAdminCookie } from "@shared/security/admin-auth";
import { getDb } from "@shared/db/client";

export async function GET(request) {
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({
      databaseConfigured: false,
      stats: {
        total: 0,
        published: 0,
        unpublished: 0,
        needsReview: 0,
        processing: 0,
        failed: 0,
        chunks: 0,
        categories: 0,
        tags: 0,
      },
      recentDocuments: [],
      recentActivity: [],
    });
  }

  const [
    total,
    published,
    needsReview,
    processing,
    failed,
    chunks,
    categories,
    tags,
    recentDocuments,
    recentActivity,
  ] = await Promise.all([
    db.knowledgeDocument.count(),
    db.knowledgeDocument.count({ where: { status: "PUBLISHED" } }),
    db.knowledgeDocument.count({ where: { status: "NEEDS_REVIEW" } }),
    db.knowledgeDocument.count({ where: { status: "PROCESSING" } }),
    db.knowledgeDocument.count({ where: { status: "FAILED" } }),
    db.knowledgeChunk.count(),
    db.knowledgeCategory.count(),
    db.knowledgeTag.count(),
    db.knowledgeDocument.findMany({
      orderBy: { updatedAt: "desc" },
      take: 6,
      include: { category: true, _count: { select: { chunks: true } } },
    }),
    db.knowledgeActivityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return NextResponse.json({
    databaseConfigured: true,
    stats: {
      total,
      published,
      unpublished: Math.max(0, total - published),
      needsReview,
      processing,
      failed,
      chunks,
      categories,
      tags,
    },
    recentDocuments,
    recentActivity,
  });
}
