"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UploadCloud,
  Library,
  FolderKanban,
  FileCheck2,
  FlaskConical,
  Settings,
  ShieldCheck,
  Lock,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Upload Center", href: "/upload", icon: UploadCloud },
  { label: "Library", href: "/library", icon: Library },
  { label: "Categories", href: "/categories", icon: FolderKanban },
  { label: "Review Queue", href: "/review", icon: FileCheck2 },
  { label: "AI Playground", href: "/playground", icon: FlaskConical },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const [authenticated, setAuthenticated] = useState(false);
  const [secret, setSecret] = useState("");
  const [authError, setAuthError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => setAuthenticated(Boolean(d?.authenticated)))
      .catch(() => setAuthenticated(false));
  }, []);

  const unlock = async (e) => {
    e.preventDefault();
    if (!secret.trim()) return;
    setBusy(true);
    setAuthError("");
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: secret.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Access denied.");
      setAuthenticated(true);
      setSecret("");
    } catch (err) {
      setAuthError(err?.message || "Could not verify access secret.");
    } finally {
      setBusy(false);
    }
  };

  const lock = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setAuthenticated(false);
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="mb-4 px-2">
          <Link href="/" className="admin-brand">
            ashenafi<span>.</span>
          </Link>
          <div className="admin-mono mt-1" style={{ color: "#9E958A" }}>
            Knowledge Admin
          </div>
        </div>

        <nav className="d-flex flex-column gap-1 flex-grow-1" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-nav-link ${active ? "active" : ""}`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 pt-3" style={{ borderTop: "1px solid rgba(255,248,237,0.1)" }}>
          {authenticated ? (
            <button
              type="button"
              onClick={lock}
              className="admin-nav-link w-100 border-0 bg-transparent text-start"
            >
              <ShieldCheck size={17} style={{ color: "#4ADE80" }} />
              <span>Session Active (Lock)</span>
            </button>
          ) : (
            <div className="d-flex align-items-center gap-2 px-2 small" style={{ color: "#FFD0A3" }}>
              <Lock size={14} />
              <span>Protected Workspace</span>
            </div>
          )}
        </div>
      </aside>

      <main className="admin-main">
        {!authenticated && (
          <div className="admin-card p-3 p-md-4 mb-4 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
            <div>
              <div className="admin-mono" style={{ color: "var(--accent-deep)" }}>
                Private Access Required for Mutations
              </div>
              <div className="small" style={{ color: "var(--text-secondary)" }}>
                Enter your server-side <code>ADMIN_ACCESS_SECRET</code> to unlock uploads, publishing, and playground testing via an HTTP-only cookie.
              </div>
            </div>
            <form onSubmit={unlock} className="d-flex flex-wrap gap-2">
              <input
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="Admin access secret"
                className="form-control"
                style={{ minWidth: 210, borderRadius: 999 }}
                aria-label="Admin access secret"
              />
              <button type="submit" disabled={busy} className="btn-admin-primary">
                {busy ? "Verifying..." : "Unlock Session"}
              </button>
            </form>
            {authError && (
              <div className="small text-danger w-100">{authError}</div>
            )}
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
