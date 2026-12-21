import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Github, CheckCircle2 } from "lucide-react";
import { projects } from "@/data/portfolio";
import ProjectPreview from "@/components/ProjectPreview";

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return {
    title: project.name,
    description: project.description,
  };
}

export default async function ProjectDetailPage({ params }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <>
      <section className="inner-hero">
        <div className="container">
          <Link
            href="/projects"
            className="d-inline-flex align-items-center gap-2 small fw-semibold mb-4"
            style={{ color: "var(--text-secondary)" }}
          >
            <ArrowLeft size={16} />
            Back to all projects
          </Link>

          <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
            <span className="eyebrow mb-0">
              <span className="eyebrow-dot" aria-hidden="true" />
              Project {project.number}
            </span>
            <span
              className="font-mono-label"
              style={{ color: "var(--text-muted)" }}
            >
              {project.projectType}
            </span>
          </div>

          <h1 className="page-title mb-3">{project.name}</h1>
          <p className="mb-4" style={{ maxWidth: "66ch", fontSize: "1.1rem" }}>
            {project.description}
          </p>

          <div className="d-flex flex-wrap gap-3">
            {project.website && (
              <a
                href={project.website}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-brand btn-brand-accent"
              >
                Visit Live Website
                <ArrowUpRight size={17} />
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-brand btn-brand-outline"
              >
                <Github size={17} />
                View Source on GitHub
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="surface-card overflow-hidden mb-5">
            <ProjectPreview
              src={project.image}
              alt={`${project.name} interface preview`}
              number={project.number}
              isCustomPreview={project.isCustomPreview}
              priority
            />
          </div>

          <div className="row g-5">
            <div className="col-lg-7">
              <div className="mb-5">
                <span className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden="true" />
                  Overview
                </span>
                <h2 className="h3 mb-3">About {project.name}</h2>
                <p style={{ fontSize: "1.02rem", lineHeight: 1.75 }}>
                  {project.overview}
                </p>
              </div>

              <div className="mb-5">
                <span className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden="true" />
                  Problem
                </span>
                <h2 className="h3 mb-3">What it addresses</h2>
                <p style={{ fontSize: "1.02rem", lineHeight: 1.75 }}>
                  {project.problem}
                </p>
              </div>

              <div>
                <span className="eyebrow">
                  <span className="eyebrow-dot" aria-hidden="true" />
                  Key Features
                </span>
                <h2 className="h3 mb-3">Core capabilities</h2>
                <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                  {project.features.map((feature) => (
                    <li
                      key={feature}
                      className="d-flex align-items-start gap-3"
                    >
                      <CheckCircle2
                        size={19}
                        className="flex-shrink-0 mt-1"
                        style={{ color: "var(--accent-deep)" }}
                      />
                      <span style={{ color: "var(--text-primary)" }}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="surface-card p-4 p-md-5">
                <h3 className="h5 mb-3">Project Details</h3>

                <div className="mb-4">
                  <div
                    className="font-mono-label mb-1"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Category
                  </div>
                  <div className="fw-medium">{project.category}</div>
                </div>

                <div className="mb-4">
                  <div
                    className="font-mono-label mb-2"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Technology Stack
                  </div>
                  {project.technologies && project.technologies.length > 0 ? (
                    <div className="d-flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span key={tech} className="tech-badge">
                          {tech}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="small mb-0" style={{ color: "var(--text-muted)" }}>
                      Editable in <code>data/portfolio.js</code>
                    </p>
                  )}
                </div>

                <hr
                  style={{ borderColor: "var(--border-subtle)", opacity: 1 }}
                />

                <div className="d-flex flex-column gap-2 pt-2">
                  <Link
                    href="/projects"
                    className="btn-brand btn-brand-outline w-100"
                  >
                    <ArrowLeft size={16} />
                    Back to Projects
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
