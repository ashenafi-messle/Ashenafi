import Link from "next/link";
import { ArrowUpRight, Github, ArrowRight } from "lucide-react";
import ProjectPreview from "@/components/ProjectPreview";

export default function ProjectCard({ project, priority = false }) {
  const hasWebsite = Boolean(project.website);
  const hasGithub = Boolean(project.github);

  return (
    <article className="project-card">
      <Link
        href={`/projects/${project.slug}`}
        className="project-preview-link"
        aria-label={`View details for ${project.name}`}
      >
        <ProjectPreview
          src={project.image}
          alt={`${project.name} interface preview`}
          number={project.number}
          isCustomPreview={project.isCustomPreview}
          priority={priority}
        />
      </Link>

      <div className="p-4 d-flex flex-column flex-grow-1">
        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
          <span className="project-category-label">{project.category}</span>
        </div>

        <h3 className="h4 mb-2">
          <Link
            href={`/projects/${project.slug}`}
            className="project-title-link"
          >
            {project.name}
          </Link>
        </h3>

        <p className="mb-3 flex-grow-1" style={{ fontSize: "0.95rem" }}>
          {project.description}
        </p>

        {project.technologies && project.technologies.length > 0 && (
          <div className="d-flex flex-wrap gap-2 mb-4">
            {project.technologies.map((tech) => (
              <span key={tech} className="tech-badge">
                {tech}
              </span>
            ))}
          </div>
        )}

        <div
          className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 mt-auto"
          style={{ borderTop: "1px solid var(--border-subtle)" }}
        >
          <div className="d-flex flex-wrap align-items-center gap-3">
            {hasWebsite && (
              <a
                href={project.website}
                target="_blank"
                rel="noopener noreferrer"
                className="project-action-link project-action-primary"
              >
                Live Website
                <ArrowUpRight size={15} />
              </a>
            )}

            {hasGithub && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="project-action-link"
              >
                <Github size={15} />
                GitHub
              </a>
            )}

            {!hasWebsite && !hasGithub && (
              <span
                className="small"
                style={{ color: "var(--text-muted)" }}
              >
                {project.projectType}
              </span>
            )}
          </div>

          <Link
            href={`/projects/${project.slug}`}
            className="project-detail-arrow"
            aria-label={`Open ${project.name} case study`}
          >
            Details
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
