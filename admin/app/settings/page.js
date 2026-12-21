"use client";

import { useState, useEffect } from "react";

export default function SettingsPage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/health")
      .then(async (r) => {
        const json = await r.json().catch(() => ({}));
        if (!r.ok) {
          setError(r.status === 401 ? "Unlock your admin session to view live service health." : "Failed to load health.");
          return;
        }
        setHealth(json);
      })
      .catch(() => setError("Network error while checking health."));
  }, []);

  const badge = (ok) => (
    <span className={`status-pill ${ok ? "status-published" : "status-needs_review"}`}>
      {ok ? "Configured" : "Pending"}
    </span>
  );

  return (
    <div>
      <div className="admin-mono mb-1" style={{ color: "var(--accent-deep)" }}>
        Configuration
      </div>
      <h1 className="h2 fw-bold mb-1">System Settings &amp; Health</h1>
      <p className="small mb-4" style={{ color: "var(--text-secondary)" }}>
        Live configuration status. Environment secrets are strictly server-side and never displayed here.
      </p>

      {error && <div className="alert alert-light border small mb-3">{error}</div>}

      <div className="row g-3">
        <div className="col-md-6">
          <div className="admin-card p-4 h-100">
            <h2 className="h6 fw-bold mb-3">Connected Services</h2>
            <div className="d-flex justify-content-between mb-2 small">
              <span>Neon PostgreSQL (`DATABASE_URL`)</span>
              {health ? badge(health.databaseConfigured) : "—"}
            </div>
            <div className="d-flex justify-content-between mb-2 small">
              <span>Groq AI (`GROQ_API_KEY`)</span>
              {health ? badge(health.groqConfigured) : "—"}
            </div>
            <div className="d-flex justify-content-between mb-2 small">
              <span>Embedding Provider</span>
              {health ? badge(health.embeddingConfigured) : "—"}
            </div>
            <div className="d-flex justify-content-between small">
              <span>Cloudinary Object Storage</span>
              {health ? badge(health.storageConfigured) : "—"}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="admin-card p-4 h-100">
            <h2 className="h6 fw-bold mb-3">Retrieval &amp; Model Defaults</h2>
            <p className="small mb-2">Model: <code>{health?.model || "openai/gpt-oss-120b"}</code></p>
            <p className="small mb-2">Max retrieved chunks: <code>6</code></p>
            <p className="small mb-0">Upload limit: <code>10 MB</code></p>
          </div>
        </div>
      </div>
    </div>
  );
}
