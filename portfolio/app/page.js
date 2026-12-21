import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  Github,
  Linkedin,
  Mail,
  Layers,
  Smartphone,
  Database,
  Sparkles,
} from "lucide-react";
import {
  siteConfig,
  projects,
  services,
  featuredTech,
} from "@/data/portfolio";
import HeroPortrait from "@/components/HeroPortrait";
import ProjectCard from "@/components/ProjectCard";

const iconMap = {
  Layers,
  Smartphone,
  Database,
  Sparkles,
};

export default function HomePage() {
  const featuredProjects = projects.filter((p) => p.featured);

  return (
    <>
      {/* =================================================================
          A. HERO SECTION
          ================================================================= */}
      <section className="hero-section">
        <div className="hero-glow-orb hero-glow-orb-1" aria-hidden="true" />
        <div className="hero-glow-orb hero-glow-orb-2" aria-hidden="true" />
        <div className="hero-grid-overlay" aria-hidden="true" />

        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-5">
            <div className="col-lg-8">
              <div className="animate-fade-up mb-4 d-flex flex-wrap align-items-center gap-3">
                <span className="availability-pill">
                  <span className="availability-dot" aria-hidden="true" />
                  {siteConfig.availability}
                </span>
                <span
                  className="font-mono-label"
                  style={{ color: "rgba(255, 248, 237, 0.85)" }}
                >
                  {siteConfig.location}
                </span>
              </div>

              <h1 className="display-hero hero-headline animate-fade-up delay-1 mb-4">
                Hey, I&apos;m Ashenafi.
                <br />
                I build things that matter.
              </h1>

              <p className="hero-subtext animate-fade-up delay-2 mb-4">
                I turn complex ideas into useful digital products — from
                polished web experiences and mobile applications to scalable
                backends and AI-powered solutions.
              </p>

              <div className="animate-fade-up delay-3 d-flex flex-wrap align-items-center gap-3 mb-4">
                <Link href="/projects" className="btn-brand btn-brand-primary">
                  Explore My Work
                  <ArrowRight size={17} />
                </Link>
                <Link href="/contact" className="btn-brand btn-brand-outline">
                  Let&apos;s Talk
                  <ArrowUpRight size={17} />
                </Link>
              </div>

              <div className="animate-fade-up delay-4 d-flex align-items-center gap-2 pt-2">
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="hero-social-btn"
                  aria-label="Send email"
                >
                  <Mail size={18} />
                </a>
                <a
                  href={siteConfig.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-btn"
                  aria-label="GitHub profile"
                >
                  <Github size={18} />
                </a>
                <a
                  href={siteConfig.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-btn"
                  aria-label="LinkedIn profile"
                >
                  <Linkedin size={18} />
                </a>
              </div>
            </div>

            <div className="col-lg-4 d-flex justify-content-start justify-content-lg-end animate-fade-up delay-2">
              <div className="text-lg-center">
                <HeroPortrait />
                <p
                  className="font-mono-label mt-3 mb-0"
                  style={{ color: "rgba(255, 248, 237, 0.9)" }}
                >
                  Software Engineer
                </p>
                <p
                  className="small mb-0"
                  style={{ color: "rgba(255, 248, 237, 0.78)" }}
                >
                  Full-Stack · Mobile · AI
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 d-none d-md-flex justify-content-center">
            <a href="#intro" className="scroll-indicator">
              <ArrowDown size={14} />
              Scroll to explore
            </a>
          </div>
        </div>
      </section>

      {/* =================================================================
          B. INTRODUCTION SECTION
          ================================================================= */}
      <section id="intro" className="section-pad">
        <div className="container">
          <div className="row g-5 align-items-start">
            <div className="col-lg-5">
              <span className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                About
              </span>
              <h2 className="section-title mb-0">
                Curious by nature.
                <br />
                Engineer by craft.
              </h2>
            </div>

            <div className="col-lg-7">
              <p
                className="mb-4"
                style={{
                  fontSize: "clamp(1.05rem, 1.5vw, 1.2rem)",
                  color: "var(--text-primary)",
                  lineHeight: 1.7,
                }}
              >
                I&apos;m {siteConfig.fullName}, a software engineer focused on
                designing and building dependable digital products across web,
                mobile, and backend systems.
              </p>
              <p className="mb-4" style={{ maxWidth: "62ch" }}>
                My approach combines clean architecture with strong product
                instincts: understanding the real problem first, structuring
                reliable databases and APIs, and crafting interfaces that feel
                calm, intuitive, and fast on every device. I also enjoy
                exploring practical AI and LLM integrations that make software
                genuinely more capable.
              </p>
              <Link
                href="/skills"
                className="d-inline-flex align-items-center gap-2 fw-semibold"
                style={{ color: "var(--accent-deep)" }}
              >
                Explore my technical stack
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          C. FEATURED PROJECTS
          ================================================================= */}
      <section className="section-pad section-surface-secondary">
        <div className="container">
          <div className="row align-items-end g-4 mb-5">
            <div className="col-lg-7">
              <span className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                Selected Work
              </span>
              <h2 className="section-title mb-0">Ideas, meet execution.</h2>
            </div>
            <div className="col-lg-5 text-lg-end">
              <Link href="/projects" className="btn-brand btn-brand-outline">
                View All Projects
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="row g-4">
            {featuredProjects.map((project) => (
              <div key={project.slug} className="col-12 col-md-6 col-lg-4">
                <ProjectCard project={project} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          D. SERVICES SECTION
          ================================================================= */}
      <section className="section-pad">
        <div className="container">
          <div className="row g-4 mb-5">
            <div className="col-lg-7">
              <span className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                What I Do
              </span>
              <h2 className="section-title mb-0">
                From first sketch to finished product.
              </h2>
            </div>
          </div>

          <div className="row g-4">
            {services.map((service) => {
              const IconComponent = iconMap[service.icon] || Layers;
              return (
                <div key={service.id} className="col-12 col-md-6">
                  <div className="service-card">
                    <div className="service-icon-wrap">
                      <IconComponent size={24} />
                    </div>
                    <h3 className="h4 mb-2">{service.title}</h3>
                    <p className="mb-0" style={{ maxWidth: "48ch" }}>
                      {service.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================
          E. SKILLS PREVIEW
          ================================================================= */}
      <section className="section-pad section-surface-secondary">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-5">
              <span className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                Capabilities
              </span>
              <h2 className="section-title mb-3">Tools of the trade.</h2>
              <p className="mb-4" style={{ maxWidth: "44ch" }}>
                A focused stack across modern frontend frameworks, cross-platform
                mobile development, relational databases, and practical AI
                tooling.
              </p>
              <Link href="/skills" className="btn-brand btn-brand-primary">
                View All Skills
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="col-lg-7">
              <div className="surface-card p-4 p-md-5">
                <div className="d-flex flex-wrap gap-2">
                  {featuredTech.map((tech) => (
                    <span key={tech} className="skill-chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          F. FINAL CTA (DARK SECTION)
          ================================================================= */}
      <section className="section-pad">
        <div className="container">
          <div className="cta-dark-card">
            <div className="cta-dark-glow" aria-hidden="true" />
            <div className="row align-items-center g-4 position-relative">
              <div className="col-lg-8">
                <span
                  className="eyebrow"
                  style={{ color: "#FFD0A3" }}
                >
                  <span className="eyebrow-dot" aria-hidden="true" />
                  Open for Collaboration
                </span>
                <h2
                  className="section-title mb-3"
                  style={{ color: "#FFF8ED" }}
                >
                  Let&apos;s make something meaningful.
                </h2>
                <p
                  className="mb-0"
                  style={{ color: "#B8AFA4", maxWidth: "52ch", fontSize: "1.05rem" }}
                >
                  Whether you have a product idea, need a reliable full-stack
                  engineer, or want to collaborate on a web, mobile, or AI
                  project — I&apos;d love to hear from you.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link href="/contact" className="btn-brand btn-brand-accent">
                  Get in Touch
                  <ArrowUpRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
