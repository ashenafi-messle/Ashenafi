"use client";

import { useEffect, useState } from "react";
import { FlaskConical, Send } from "lucide-react";

export default function PlaygroundPage() {
  const [question, setQuestion] = useState("");
  const [includeUnpublished, setIncludeUnpublished] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [backfillLoading, setBackfillLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/ai/status")
      .then((res) => res.json())
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  const runBackfill = async () => {
    if (!window.confirm("Start a safe 25-document embedding backfill?")) return;
    setBackfillLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/ai/backfill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit: 25 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Backfill failed.");
      setStatus((current) => ({
        ...current,
        documents: current?.documents,
        chunks: data.processed ? (current?.chunks || 0) : current?.chunks,
      }));
      setError(data.failed ? `${data.failed} document(s) failed during backfill.` : "");
    } catch (err) {
      setError(err?.message || "Backfill failed.");
    } finally {
      setBackfillLoading(false);
    }
  };

  const runTest = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question.trim(), includeUnpublished }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Playground test failed.");
      setResult(data);
    } catch (err) {
      setError(err?.message || "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="admin-mono mb-1" style={{ color: "var(--accent-deep)" }}>
        Verification
      </div>
      <h1 className="h2 fw-bold mb-1">AI Testing Playground</h1>
      <p className="small mb-4" style={{ color: "var(--text-secondary)" }}>
        Test retrieval grounding, model metadata, and response latency against published or private preview knowledge.
      </p>

      {status && (
        <div className="admin-card p-3 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="small">
            <strong>RAG status:</strong>{" "}
            Groq {status.groq?.configured ? "configured" : "missing"} |{" "}
            Embeddings {status.embedding?.configured ? "configured" : "missing"} |{" "}
            {status.documents || 0} documents | {status.chunks || 0} chunks | {status.embeddedChunks || 0} embedded
          </div>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={runBackfill} disabled={backfillLoading}>
            {backfillLoading ? "Starting..." : "Run 25-document backfill"}
          </button>
        </div>
      )}

      <form onSubmit={runTest} className="admin-card p-4 mb-4">
        <div className="mb-3">
          <label className="form-label admin-mono">Test Question</label>
          <textarea
            className="form-control"
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question to inspect RAG retrieval and Groq output..."
          />
        </div>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <label className="form-check-label d-flex align-items-center gap-2 small">
            <input
              type="checkbox"
              className="form-check-input"
              checked={includeUnpublished}
              onChange={(e) => setIncludeUnpublished(e.target.checked)}
            />
            Include unpublished knowledge (private preview mode)
          </label>
          <button type="submit" disabled={loading} className="btn-admin-accent">
            {loading ? "Testing..." : <><Send size={15} /> Run Test</>}
          </button>
        </div>
      </form>

      {error && <div className="alert alert-danger small">{error}</div>}

      {result && (
        <div className="admin-card p-4">
          <div className="d-flex flex-wrap gap-3 mb-3 small">
            <span className="status-pill">Model: {result.model}</span>
            <span className="status-pill">Latency: {result.durationMs}ms</span>
            <span className={`status-pill ${result.grounded ? "status-published" : "status-needs_review"}`}>
              {result.grounded ? "Grounded" : "Not Grounded"}
            </span>
          </div>
          <h2 className="h6 fw-bold mb-2">
            <FlaskConical size={16} className="me-1" /> Generated Answer
          </h2>
          <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>{result.reply}</p>
          {Array.isArray(result.sources) && result.sources.length > 0 && (
            <div className="mt-4">
              <h3 className="h6 fw-bold">Retrieved Sources</h3>
              <ul className="mb-0 small">
                {result.sources.map((source) => (
                  <li key={source.chunkId || source.documentId}>
                    {source.title || "Untitled document"}
                    {typeof source.relevance === "number" ? ` - relevance ${source.relevance.toFixed(3)}` : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
