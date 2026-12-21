"use client";

import { useState, useEffect, useCallback } from "react";
import { CheckCircle2, Archive, RefreshCw } from "lucide-react";

export default function ReviewPage() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/documents");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage(res.status === 401 ? "Unlock your admin session to review documents." : json?.error || "Failed to load queue.");
        return;
      }
      setDocs((json.documents || []).filter((d) => d.status === "NEEDS_REVIEW" || d.status === "APPROVED"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (id, action) => {
    const res = await fetch(`/api/documents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) load();
  };

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
        <div>
          <div className="admin-mono mb-1" style={{ color: "var(--accent-deep)" }}>
            Editorial Approval
          </div>
          <h1 className="h2 fw-bold mb-1">Knowledge Review Queue</h1>
          <p className="small mb-0" style={{ color: "var(--text-secondary)" }}>
            Approve and publish reviewed entries before they become visible to the public AI assistant.
          </p>
        </div>
        <button type="button" onClick={load} className="btn btn-outline-dark rounded-pill px-3">
          <RefreshCw size={15} className="me-1" /> Refresh
        </button>
      </div>

      {message && <div className="alert alert-light border small mb-3">{message}</div>}

      {loading ? (
        <div className="admin-card p-5 text-center small">Loading review queue...</div>
      ) : docs.length === 0 ? (
        <div className="admin-card p-5 text-center">
          <h2 className="h5 fw-bold mb-2">No documents awaiting review</h2>
          <p className="small mb-0" style={{ color: "var(--text-secondary)" }}>
            Entries submitted for review will appear here.
          </p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {docs.map((doc) => (
            <div key={doc.id} className="admin-card p-4">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                <h2 className="h5 fw-bold mb-0">{doc.title}</h2>
                <span className={`status-pill status-${doc.status.toLowerCase()}`}>{doc.status}</span>
              </div>
              <p className="small mb-3" style={{ color: "var(--text-secondary)", whiteSpace: "pre-wrap" }}>
                {(doc.extractedText || doc.description || "No extracted text preview available.").slice(0, 420)}
              </p>
              <div className="d-flex flex-wrap gap-2">
                <button type="button" className="btn-admin-accent" onClick={() => act(doc.id, "publish")}>
                  <CheckCircle2 size={15} /> Approve &amp; Publish
                </button>
                <button type="button" className="btn btn-outline-secondary rounded-pill px-3" onClick={() => act(doc.id, "archive")}>
                  <Archive size={15} className="me-1" /> Archive
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
