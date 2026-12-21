"use client";

import { useState, useEffect, useCallback } from "react";
import { RefreshCw, Trash2, CheckCircle2, Archive } from "lucide-react";

export default function LibraryPage() {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/documents");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage(res.status === 401 ? "Unlock your admin session to view the library." : json?.error || "Failed to load documents.");
        return;
      }
      setDocuments(json.documents || []);
    } catch {
      setMessage("Network error while loading documents.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const mutateDoc = async (id, action) => {
    setMessage("");
    const res =
      action === "delete"
        ? await fetch(`/api/documents/${id}`, { method: "DELETE" })
        : await fetch(`/api/documents/${id}`, {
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

  const filtered = documents.filter((d) => {
    const matchSearch =
      !search.trim() ||
      d.title?.toLowerCase().includes(search.toLowerCase()) ||
      d.description?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || d.status === statusFilter;
    const matchSource = !sourceFilter || d.sourceType === sourceFilter;
    return matchSearch && matchStatus && matchSource;
  });

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
        <div>
          <div className="admin-mono mb-1" style={{ color: "var(--accent-deep)" }}>
            Repository
          </div>
          <h1 className="h2 fw-bold mb-1">Knowledge Library</h1>
          <p className="small mb-0" style={{ color: "var(--text-secondary)" }}>
            Manage uploaded documents and manual knowledge entries in Neon PostgreSQL.
          </p>
        </div>
        <button type="button" onClick={load} className="btn btn-outline-dark rounded-pill px-3">
          <RefreshCw size={15} className="me-1" /> Refresh
        </button>
      </div>

      <div className="admin-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-5">
            <input
              type="text"
              className="form-control"
              placeholder="Search title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="UPLOADED">UPLOADED</option>
              <option value="NEEDS_REVIEW">NEEDS_REVIEW</option>
              <option value="APPROVED">APPROVED</option>
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="FAILED">FAILED</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </div>
          <div className="col-md-4">
            <select className="form-select" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
              <option value="">All Sources</option>
              <option value="FILE">FILE</option>
              <option value="MANUAL">MANUAL</option>
            </select>
          </div>
        </div>
      </div>

      {message && <div className="alert alert-light border small mb-3">{message}</div>}

      <div className="admin-card p-0 overflow-hidden">
        {loading ? (
          <div className="p-5 text-center small">Loading documents...</div>
        ) : filtered.length === 0 ? (
          <div className="p-5 text-center">
            <h2 className="h6 fw-bold mb-1">No matching documents</h2>
            <p className="small mb-0" style={{ color: "var(--text-secondary)" }}>
              Upload a file or add a manual entry from the Upload Center.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">Title</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((doc) => (
                  <tr key={doc.id}>
                    <td className="ps-4">
                      <div className="fw-semibold small">{doc.title}</div>
                      <div className="text-muted" style={{ fontSize: "0.76rem" }}>
                        {doc.description || "No description"}
                      </div>
                    </td>
                    <td>
                      <span className="status-pill">{doc.sourceType}</span>
                    </td>
                    <td>
                      <span className={`status-pill status-${doc.status.toLowerCase()}`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="text-end pe-4">
                      <div className="d-inline-flex gap-1">
                        <button
                          type="button"
                          title={doc.isPublished ? "Unpublish" : "Publish"}
                          className="btn btn-sm btn-outline-success"
                          onClick={() => mutateDoc(doc.id, doc.isPublished ? "unpublish" : "publish")}
                        >
                          <CheckCircle2 size={14} />
                        </button>
                        <button
                          type="button"
                          title="Archive"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => mutateDoc(doc.id, "archive")}
                        >
                          <Archive size={14} />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => mutateDoc(doc.id, "delete")}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
