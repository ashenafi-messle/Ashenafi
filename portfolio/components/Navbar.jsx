"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { navLinks, siteConfig } from "@/data/portfolio";

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile overlay is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={`site-nav ${scrolled ? "scrolled" : ""} ${
          isHome ? "site-nav-on-hero" : ""
        }`}
      >
        <div className="container">
          <div className="d-flex align-items-center justify-content-between">
            <Link
              href="/"
              className="site-nav-brand"
              aria-label={`${siteConfig.fullName} home`}
            >
              {siteConfig.brand}
              <span className="brand-dot">.</span>
            </Link>

            {/* Desktop navigation */}
            <nav
              className="d-none d-md-flex align-items-center gap-1"
              aria-label="Primary navigation"
            >
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`nav-link-item ${isActive ? "active" : ""}`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/contact"
                className={`btn-brand nav-cta ms-2 ${
                  isHome && !scrolled
                    ? "btn-brand-ghost-light"
                    : "btn-brand-primary"
                }`}
              >
                Let&apos;s Talk
                <ArrowUpRight size={15} />
              </Link>
            </nav>

            {/* Mobile menu toggle */}
            <button
              type="button"
              className="mobile-menu-btn d-md-none"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen overlay menu */}
      <div
        className={`mobile-overlay d-md-none ${menuOpen ? "open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <nav aria-label="Mobile navigation">
          <div className="d-flex flex-column mb-5">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`mobile-overlay-link ${isActive ? "active" : ""}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight size={24} />
                </Link>
              );
            })}
          </div>

          <div className="mt-4">
            <p className="font-mono-label mb-2" style={{ color: "#B8AFA4" }}>
              {siteConfig.location} · {siteConfig.availability}
            </p>
            <Link
              href="/contact"
              className="btn-brand btn-brand-accent w-100 mt-2"
              onClick={() => setMenuOpen(false)}
            >
              Start a Conversation
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
