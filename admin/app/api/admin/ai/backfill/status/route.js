import { NextResponse } from "next/server";
import { hasValidAdminCookie } from "@shared/security/admin-auth";
import { getDb } from "@shared/db/client";

export async function GET(request) {
  if (!hasValidAdminCookie(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const db = getDb();
  if (!db) return NextResponse.json({ databaseConfigured: false });
  const [processing, failed, completed] = await Promise.all([
    db.documentProcessingJob.count({ where: { status: "PROCESSING" } }),
    db.documentProcessingJob.count({ where: { status: "FAILED" } }),
    db.documentProcessingJob.count({ where: { status: "COMPLETED" } }),
  ]);
  const latestJobs = await db.documentProcessingJob.findMany({
    take: 20,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ processing, failed, completed, latestJobs });
}
