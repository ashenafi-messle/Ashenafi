import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { skillGroups } from "@/data/portfolio";

export const metadata = {
  title: "Skills",
  description:
    "Technical skills of Ashenafi Messle across frontend, backend, mobile, database, infrastructure, and AI tools.",
};

export default function SkillsPage() {
  return (
    <>
      <section className="inner-hero">
        <div className="container">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Technical Stack
          </span>
          <h1 className="page-title mb-3">Skills &amp; Technologies</h1>
          <p className="mb-0" style={{ maxWidth: "60ch", fontSize: "1.08rem" }}>
            The languages, frameworks, databases, and developer tools I use to
            take products from architecture to production.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="row g-4">
            {skillGroups.map((group) => (
              <div key={group.title} className="col-12 col-md-6">
                <div className="skill-group-card d-flex flex-column">
                  <div className="mb-4">
                    <h2 className="h4 mb-2">{group.title}</h2>
                    <p className="mb-0 small">{group.description}</p>
                  </div>
                  <div className="d-flex flex-wrap gap-2 mt-auto">
                    {group.items.map((item) => (
                      <span key={item} className="skill-chip">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="surface-card p-4 p-md-5 mt-5 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
            <div>
              <h2 className="h4 mb-2">Want to see these tools in action?</h2>
              <p className="mb-0">
                Explore the platforms and mobile applications built with this
                stack.
              </p>
            </div>
            <Link href="/projects" className="btn-brand btn-brand-primary flex-shrink-0">
              Browse Projects
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
