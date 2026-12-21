"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { UploadCloud, FlaskConical, Library, FileCheck2, RefreshCw } from "lucide-react";

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/dashboard");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) {
          setError("Unlock your admin session above to load live Neon PostgreSQL statistics.");
        } else {
          setError(json?.error || "Failed to load dashboard statistics.");
        }
        return;
      }
      setData(json);
    } catch {
      setError("Network error while loading dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = data?.stats || {};
  const statCards = [
    { label: "Total Documents", value: stats.total ?? "—", note: "All sources in Neon DB" },
    { label: "Published", value: stats.published ?? "—", note: "Live in public AI" },
    { label: "Pending Review", value: stats.needsReview ?? "—", note: "NEEDS_REVIEW queue" },
    { label: "Processing", value: stats.processing ?? "—", note: "Active jobs" },
    { label: "Failed", value: stats.failed ?? "—", note: "Needs retry" },
    { label: "Knowledge Chunks", value: stats.chunks ?? "—", note: "pgvector indexed" },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
        <div>
          <div className="admin-mono mb-1" style={{ color: "var(--accent-deep)" }}>
            Workspace Overview
          </div>
          <h1 className="h2 fw-bold mb-1">Knowledge Management Dashboard</h1>
          <p className="mb-0 small" style={{ color: "var(--text-secondary)" }}>
            Live statistics directly from Neon PostgreSQL.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button type="button" onClick={loadDashboard} className="btn btn-outline-dark rounded-pill px-3" disabled={loading}>
            <RefreshCw size={15} className="me-1" />
            Refresh
          </button>
          <Link href="/upload" className="btn-admin-accent">
            <UploadCloud size={16} />
            Add Knowledge
          </Link>
          <Link href="/playground" className="btn-admin-primary">
            <FlaskConical size={16} />
            Playground
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-light border small mb-4">{error}</div>}

      <div className="row g-3 mb-4">
        {statCards.map((card) => (
          <div key={card.label} className="col-12 col-sm-6 col-xl-4">
            <div className="admin-card p-4 h-100">
              <div className="admin-mono mb-2" style={{ color: "var(--text-muted)" }}>
                {card.label}
              </div>
              <div className="display-6 fw-bold mb-1">{loading ? "…" : card.value}</div>
              <div className="small" style={{ color: "var(--text-secondary)" }}>
                {card.note}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="admin-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h5 fw-bold mb-0">Recent Documents</h2>
              <Library size={18} style={{ color: "var(--text-muted)" }} />
            </div>
            {data?.recentDocuments?.length ? (
              <div className="d-flex flex-column gap-2">
                {data.recentDocuments.map((doc) => (
                  <div key={doc.id} className="d-flex align-items-center justify-content-between border-bottom pb-2">
                    <div className="min-w-0">
                      <div className="fw-semibold small text-truncate">{doc.title}</div>
                      <div className="admin-mono" style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>
                        {doc.sourceType} · {doc._count?.chunks ?? 0} chunks
                      </div>
                    </div>
                    <span className={`status-pill status-${doc.status.toLowerCase()}`}>
                      {doc.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="small mb-0" style={{ color: "var(--text-secondary)" }}>
                No documents in Neon PostgreSQL yet.
              </p>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="admin-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h5 fw-bold mb-0">Recent Activity</h2>
              <FileCheck2 size={18} style={{ color: "var(--text-muted)" }} />
            </div>
            {data?.recentActivity?.length ? (
              <div className="d-flex flex-column gap-2">
                {data.recentActivity.map((log) => (
                  <div key={log.id} className="border-bottom pb-2">
                    <div className="small fw-medium">{log.summary}</div>
                    <div className="admin-mono" style={{ fontSize: "0.64rem", color: "var(--text-muted)" }}>
                      {log.action} · {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="small mb-0" style={{ color: "var(--text-secondary)" }}>
                Activity logs will appear here as you add, review, and publish knowledge.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
