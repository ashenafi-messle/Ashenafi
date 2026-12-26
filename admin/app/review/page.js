"use client";

import { useState, useEffect, useCallback } from "react";
import { CheckCircle2, Archive, RefreshCw, RotateCcw, AlertTriangle } from "lucide-react";

export default function ReviewPage() {
  const [docs, setDocs] = useState([]);
  const [failedDocs, setFailedDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [retryingId, setRetryingId] = useState(null);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/documents");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage(
          res.status === 401
            ? "Unlock your admin session to review documents."
            : json?.error || "Failed to load queue."
        );
        return;
      }
      const all = json.documents || [];
      setDocs(all.filter((d) => d.status === "NEEDS_REVIEW" || d.status === "APPROVED"));
      setFailedDocs(all.filter((d) => d.status === "FAILED"));
    } catch {
      setMessage("Network error while loading review queue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (id, action) => {
    setMessage("");
    const res = await fetch(`/api/documents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(json?.error || "Action failed.");
      return;
    }
    load();
  };

  const retryDoc = async (id) => {
    setRetryingId(id);
    setMessage("");
    try {
      const res = await fetch(`/api/documents/${id}/retry`, { method: "POST" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage(json?.error || "Retry failed.");
      } else {
        setMessage(`Recovered "${json.document?.title}" → ${json.document?.status}.`);
      }
      load();
    } catch {
      setMessage("Network error while retrying document.");
    } finally {
      setRetryingId(null);
    }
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
        <div className="admin-card p-5 text-center mb-4">
          <h2 className="h5 fw-bold mb-2">No documents awaiting review</h2>
          <p className="small mb-0" style={{ color: "var(--text-secondary)" }}>
            Entries with status <span className="status-pill status-needs_review">NEEDS_REVIEW</span> will appear here.
          </p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3 mb-5">
          {docs.map((doc) => (
            <div key={doc.id} className="admin-card p-4">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                <div className="d-flex align-items-center gap-2">
                  <h2 className="h5 fw-bold mb-0">{doc.title}</h2>
                  <span className="status-pill">{doc.sourceType}</span>
                </div>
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

      {!loading && failedDocs.length > 0 && (
        <div className="mt-4">
          <div className="d-flex align-items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-danger" />
            <h2 className="h5 fw-bold mb-0">Failed Documents ({failedDocs.length})</h2>
          </div>
          <div className="d-flex flex-column gap-3">
            {failedDocs.map((doc) => (
              <div key={doc.id} className="admin-card p-4 border-danger-subtle">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                  <div className="d-flex align-items-center gap-2">
                    <h3 className="h6 fw-bold mb-0">{doc.title}</h3>
                    <span className="status-pill">{doc.sourceType}</span>
                  </div>
                  <span className="status-pill status-failed">FAILED</span>
                </div>
                <div className="small text-danger mb-2">
                  <strong>Error:</strong> {doc.processingError || "Processing failed without a recorded error message."}
                </div>
                <div className="admin-mono mb-3" style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
                  Last updated: {new Date(doc.updatedAt).toLocaleString()}
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={retryingId === doc.id}
                    className="btn-admin-primary"
                    onClick={() => retryDoc(doc.id)}
                  >
                    <RotateCcw size={14} />
                    {retryingId === doc.id ? "Retrying..." : "Retry Processing"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill px-3"
                    onClick={() => act(doc.id, "archive")}
                  >
                    <Archive size={14} className="me-1" /> Archive
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
