import Link from "next/link";
import { Github, Linkedin, Mail } from "lucide-react";
import { navLinks, siteConfig } from "@/data/portfolio";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4 align-items-center justify-content-between">
          <div className="col-md-5">
            <Link href="/" className="site-nav-brand mb-2 d-inline-flex">
              {siteConfig.brand}
              <span className="brand-dot">.</span>
            </Link>
            <p className="mb-0 small" style={{ maxWidth: "320px" }}>
              {siteConfig.fullName} — Software Engineer building thoughtful web,
              mobile, and AI-powered products from {siteConfig.location}.
            </p>
          </div>

          <div className="col-md-7">
            <div className="d-flex flex-wrap align-items-center justify-content-md-end gap-3 gap-md-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="small fw-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {link.label}
                </Link>
              ))}

              <div className="d-flex align-items-center gap-2 ms-md-2">
                <a
                  href={`mailto:${siteConfig.email}`}
                  aria-label="Email Ashenafi"
                  className="d-inline-flex align-items-center justify-content-center rounded-circle"
                  style={{
                    width: 36,
                    height: 36,
                    border: "1px solid var(--border-subtle)",
                    color: "var(--text-primary)",
                  }}
                >
                  <Mail size={16} />
                </a>
                <a
                  href={siteConfig.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="d-inline-flex align-items-center justify-content-center rounded-circle"
                  style={{
                    width: 36,
                    height: 36,
                    border: "1px solid var(--border-subtle)",
                    color: "var(--text-primary)",
                  }}
                >
                  <Github size={16} />
                </a>
                <a
                  href={siteConfig.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  className="d-inline-flex align-items-center justify-content-center rounded-circle"
                  style={{
                    width: 36,
                    height: 36,
                    border: "1px solid var(--border-subtle)",
                    color: "var(--text-primary)",
                  }}
                >
                  <Linkedin size={16} />
                </a>
              </div>
            </div>
          </div>
        </div>

        <hr
          className="my-4"
          style={{ borderColor: "var(--border-subtle)", opacity: 1 }}
        />

        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
          <p className="font-mono-label mb-0" style={{ color: "var(--text-muted)" }}>
            © {year} {siteConfig.fullName}. All rights reserved.
          </p>
          <p className="font-mono-label mb-0" style={{ color: "var(--text-muted)" }}>
            Designed &amp; built with Next.js
          </p>
        </div>
      </div>
    </footer>
  );
}
