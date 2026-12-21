import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/portfolio";
import ProjectGallery from "@/components/ProjectGallery";

export const metadata = {
  title: "Projects",
  description:
    "A showcase of seven software engineering projects by Ashenafi Messle spanning e-commerce, EdTech, mobility, fintech, campus systems, and desktop applications.",
};

export default function ProjectsPage() {
  return (
    <>
      <section className="inner-hero">
        <div className="container">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Selected Works · 01 — 0{projects.length}
          </span>
          <h1 className="page-title mb-3">Projects &amp; Case Studies</h1>
          <p className="mb-0" style={{ maxWidth: "62ch", fontSize: "1.08rem" }}>
            Seven real software products spanning full-stack web platforms,
            cross-platform mobile apps, e-commerce storefronts, and desktop
            engineering.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <ProjectGallery />
        </div>
      </section>

      <section className="pb-5 mb-4">
        <div className="container">
          <div className="cta-dark-card">
            <div className="cta-dark-glow" aria-hidden="true" />
            <div className="row align-items-center g-4 position-relative">
              <div className="col-lg-8">
                <h2 className="h1 mb-2" style={{ color: "#FFF8ED" }}>
                  Have a product in mind?
                </h2>
                <p className="mb-0" style={{ color: "#B8AFA4" }}>
                  Let&apos;s discuss architecture, scope, and how to bring it to
                  life cleanly.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link href="/contact" className="btn-brand btn-brand-accent">
                  Start a Project
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
