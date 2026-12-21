"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus } from "lucide-react";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/categories");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage(res.status === 401 ? "Unlock your admin session to manage categories." : json?.error || "Failed to load categories.");
        return;
      }
      setCategories(json.categories || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addCategory = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setMessage("");
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), description: description.trim() || null }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(json?.error || "Could not create category.");
      return;
    }
    setName("");
    setDescription("");
    load();
  };

  return (
    <div>
      <div className="admin-mono mb-1" style={{ color: "var(--accent-deep)" }}>
        Taxonomy
      </div>
      <h1 className="h2 fw-bold mb-1">Knowledge Categories</h1>
      <p className="small mb-4" style={{ color: "var(--text-secondary)" }}>
        Stored directly in Neon PostgreSQL (`KnowledgeCategory`).
      </p>

      <form onSubmit={addCategory} className="admin-card p-4 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-md-4">
            <label className="form-label admin-mono">Category Name</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Software Projects"
            />
          </div>
          <div className="col-md-5">
            <label className="form-label admin-mono">Description</label>
            <input
              type="text"
              className="form-control"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description"
            />
          </div>
          <div className="col-md-3">
            <button type="submit" className="btn-admin-accent w-100 justify-content-center">
              <Plus size={16} /> Add Category
            </button>
          </div>
        </div>
      </form>

      {message && <div className="alert alert-light border small mb-3">{message}</div>}

      <div className="row g-3">
        {loading ? (
          <div className="col-12 small">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="col-12">
            <div className="admin-card p-4 small text-muted">No categories created yet.</div>
          </div>
        ) : (
          categories.map((cat) => (
            <div key={cat.id} className="col-12 col-md-6 col-xl-4">
              <div className="admin-card p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="admin-mono" style={{ color: "var(--text-muted)" }}>{cat.slug}</span>
                  <span className="status-pill">{cat._count?.documents ?? 0} docs</span>
                </div>
                <h2 className="h6 fw-bold mb-1">{cat.name}</h2>
                <p className="small mb-0" style={{ color: "var(--text-secondary)" }}>
                  {cat.description || "No description"}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
