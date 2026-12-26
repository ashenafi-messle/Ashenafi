"use client";

import { useState, useEffect } from "react";
import { UploadCloud, FilePenLine, Eye, Save, Send } from "lucide-react";
import { DEFAULT_CATEGORIES } from "@shared/documents/categories";

const DRAFT_KEY = "ashenafi_manual_knowledge_draft_v1";

export default function UploadPage() {
  const [mode, setMode] = useState("upload"); // "upload" | "manual"

  // File upload state
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0].slug);
  const [tags, setTags] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  // Manual entry state
  const [manualTitle, setManualTitle] = useState("");
  const [manualDescription, setManualDescription] = useState("");
  const [manualCategory, setManualCategory] = useState(DEFAULT_CATEGORIES[0].slug);
  const [manualContent, setManualContent] = useState("");
  const [manualTags, setManualTags] = useState("");
  const [manualSourceRef, setManualSourceRef] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [manualStatus, setManualStatus] = useState("");
  const [submittingManual, setSubmittingManual] = useState(false);

  // Restore autosaved draft
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const d = JSON.parse(saved);
        if (d.manualTitle) setManualTitle(d.manualTitle);
        if (d.manualDescription) setManualDescription(d.manualDescription);
        if (d.manualCategory) setManualCategory(d.manualCategory);
        if (d.manualContent) setManualContent(d.manualContent);
        if (d.manualTags) setManualTags(d.manualTags);
        if (d.manualSourceRef) setManualSourceRef(d.manualSourceRef);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Autosave draft locally
  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          manualTitle,
          manualDescription,
          manualCategory,
          manualContent,
          manualTags,
          manualSourceRef,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [manualTitle, manualDescription, manualCategory, manualContent, manualTags, manualSourceRef]);

  const handleFiles = (fileList) => {
    setFiles(Array.from(fileList || []));
    setStatusMessage("");
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setStatusMessage("Please select at least one file to upload.");
      return;
    }
    setUploading(true);
    setStatusMessage("");
    try {
      const formData = new FormData();
      formData.append("file", files[0]);
      formData.append("title", title || files[0].name);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("tags", tags);

      const res = await fetch("/api/documents", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Upload failed.");
      setStatusMessage(`Uploaded "${data.document?.title}" with status ${data.document?.status}.`);
      setFiles([]);
      setTitle("");
      setDescription("");
      setTags("");
    } catch (err) {
      setStatusMessage(err?.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const submitManual = async (saveAsDraft = false) => {
    setSubmittingManual(true);
    setManualStatus("");
    try {
      const res = await fetch("/api/documents/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: manualTitle,
          description: manualDescription,
          category: manualCategory,
          content: manualContent,
          tags: manualTags,
          sourceReference: manualSourceRef,
          saveAsDraft,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Submission failed.");
      if (data.document?.status === "FAILED") {
        setManualStatus(
          `Saved "${data.document?.title}", but processing failed: ${data.ingestionError || data.document?.processingError || "Unknown error"}`
        );
      } else {
        setManualStatus(
          `Saved manual entry "${data.document?.title}" (${data.document?.status}).`
        );
      }
      if (!saveAsDraft) {
        setManualTitle("");
        setManualDescription("");
        setManualContent("");
        setManualTags("");
        setManualSourceRef("");
        localStorage.removeItem(DRAFT_KEY);
      }
    } catch (err) {
      setManualStatus(err?.message || "Submission failed.");
    } finally {
      setSubmittingManual(false);
    }
  };

  return (
    <div>
      <div className="admin-mono mb-1" style={{ color: "var(--accent-deep)" }}>
        Ingestion Center
      </div>
      <h1 className="h2 fw-bold mb-1">Add Knowledge</h1>
      <p className="small mb-4" style={{ color: "var(--text-secondary)" }}>
        Ingest verified professional knowledge via file upload or direct Markdown entry.
      </p>

      <div className="d-flex flex-wrap gap-2 mb-4" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "upload"}
          onClick={() => setMode("upload")}
          className={mode === "upload" ? "btn-admin-primary" : "btn btn-outline-dark rounded-pill px-3"}
        >
          <UploadCloud size={16} /> Document Upload
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "manual"}
          onClick={() => setMode("manual")}
          className={mode === "manual" ? "btn-admin-primary" : "btn btn-outline-dark rounded-pill px-3"}
        >
          <FilePenLine size={16} /> Manual Knowledge Entry
        </button>
      </div>

      {mode === "upload" ? (
        <form onSubmit={handleUploadSubmit} className="admin-card p-4">
          <div
            className={`dropzone-area mb-4 ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
          >
            <UploadCloud size={32} className="mb-2" style={{ color: "var(--accent-deep)" }} />
            <p className="fw-semibold mb-1">Drag &amp; drop knowledge documents here</p>
            <p className="small mb-3" style={{ color: "var(--text-secondary)" }}>
              PDF, DOCX, TXT, Markdown, CSV, JSON (max 10 MB)
            </p>
            <input
              type="file"
              multiple
              accept=".pdf,.docx,.txt,.md,.csv,.json"
              onChange={(e) => handleFiles(e.target.files)}
              className="form-control mx-auto"
              style={{ maxWidth: 320 }}
            />
            {files.length > 0 && (
              <div className="small mt-3 fw-medium">
                Selected: {files.map((f) => f.name).join(", ")}
              </div>
            )}
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label admin-mono">Document Title</label>
              <input type="text" className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label admin-mono">Category</label>
              <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {DEFAULT_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label admin-mono">Description</label>
              <textarea className="form-control" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="col-12">
              <label className="form-label admin-mono">Tags (comma separated)</label>
              <input type="text" className="form-control" value={tags} onChange={(e) => setTags(e.target.value)} />
            </div>
          </div>

          {statusMessage && <div className="alert alert-light border mt-3 mb-0 small">{statusMessage}</div>}

          <div className="mt-4">
            <button type="submit" disabled={uploading} className="btn-admin-accent">
              <UploadCloud size={16} />
              {uploading ? "Uploading..." : "Upload Document"}
            </button>
          </div>
        </form>
      ) : (
        <div className="admin-card p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="small" style={{ color: "var(--text-secondary)" }}>
              Supports long-form Markdown (headings, lists, code blocks). Drafts autosave locally.
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-dark rounded-pill"
              onClick={() => setPreviewMode((p) => !p)}
            >
              <Eye size={14} className="me-1" />
              {previewMode ? "Edit" : "Preview"}
            </button>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label admin-mono">Knowledge Title *</label>
              <input
                type="text"
                className="form-control"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                placeholder="e.g. Professional Experience Summary"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label admin-mono">Category *</label>
              <select
                className="form-select"
                value={manualCategory}
                onChange={(e) => setManualCategory(e.target.value)}
              >
                {DEFAULT_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label admin-mono">Description</label>
              <input
                type="text"
                className="form-control"
                value={manualDescription}
                onChange={(e) => setManualDescription(e.target.value)}
                placeholder="Short summary of this entry"
              />
            </div>
            <div className="col-12">
              <label className="form-label admin-mono">Knowledge Content (Markdown) *</label>
              {previewMode ? (
                <div
                  className="p-3 rounded-3 border bg-light"
                  style={{ minHeight: 240, whiteSpace: "pre-wrap", fontFamily: "var(--font-body)" }}
                >
                  {manualContent || "Nothing to preview yet."}
                </div>
              ) : (
                <textarea
                  className="form-control"
                  rows={10}
                  value={manualContent}
                  onChange={(e) => setManualContent(e.target.value)}
                  placeholder={"## Heading\n\nWrite verified facts, lists, or code snippets here..."}
                  style={{ fontFamily: "var(--font-mono)", fontSize: "0.86rem" }}
                />
              )}
            </div>
            <div className="col-md-6">
              <label className="form-label admin-mono">Tags (comma separated)</label>
              <input
                type="text"
                className="form-control"
                value={manualTags}
                onChange={(e) => setManualTags(e.target.value)}
                placeholder="experience, backend, projects"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label admin-mono">Source / Reference (optional)</label>
              <input
                type="text"
                className="form-control"
                value={manualSourceRef}
                onChange={(e) => setManualSourceRef(e.target.value)}
                placeholder="e.g. Verified CV, GitHub repo, or note"
              />
            </div>
          </div>

          {manualStatus && <div className="alert alert-light border mt-3 mb-0 small">{manualStatus}</div>}

          <div className="d-flex flex-wrap gap-2 mt-4">
            <button
              type="button"
              disabled={submittingManual}
              onClick={() => submitManual(true)}
              className="btn-admin-primary"
            >
              <Save size={15} /> Save Draft
            </button>
            <button
              type="button"
              disabled={submittingManual}
              onClick={() => submitManual(false)}
              className="btn-admin-accent"
            >
              <Send size={15} /> {submittingManual ? "Submitting..." : "Submit for Review"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
