import { Mail, Github, Linkedin, MapPin, Globe } from "lucide-react";
import { siteConfig } from "@/data/portfolio";
import ContactForm from "@/components/ContactForm";

export const metadata = {
  title: "Contact",
  description:
    "Get in touch with Ashenafi Messle for full-stack, mobile, and AI software engineering collaborations.",
};

export default function ContactPage() {
  return (
    <>
      <section className="inner-hero">
        <div className="container">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Contact
          </span>
          <h1 className="page-title mb-3">Have a project? Let&apos;s talk.</h1>
          <p className="mb-0" style={{ maxWidth: "60ch", fontSize: "1.08rem" }}>
            I&apos;m open to discussing new software products, full-stack or
            mobile engineering roles, and remote collaborations.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-5">
              <div className="surface-card p-4 p-md-5 h-100">
                <h2 className="h4 mb-4">Direct Channels</h2>

                <div className="d-flex flex-column gap-4">
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="service-icon-wrap mb-0 flex-shrink-0"
                      style={{ width: 44, height: 44 }}
                    >
                      <Mail size={19} />
                    </div>
                    <div>
                      <div className="font-mono-label mb-1" style={{ color: "var(--text-muted)" }}>
                        Email
                      </div>
                      <a
                        href={`mailto:${siteConfig.email}`}
                        className="fw-semibold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {siteConfig.email}
                      </a>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="service-icon-wrap mb-0 flex-shrink-0"
                      style={{ width: 44, height: 44 }}
                    >
                      <Github size={19} />
                    </div>
                    <div>
                      <div className="font-mono-label mb-1" style={{ color: "var(--text-muted)" }}>
                        GitHub
                      </div>
                      <a
                        href={siteConfig.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fw-semibold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        View GitHub Profile
                      </a>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="service-icon-wrap mb-0 flex-shrink-0"
                      style={{ width: 44, height: 44 }}
                    >
                      <Linkedin size={19} />
                    </div>
                    <div>
                      <div className="font-mono-label mb-1" style={{ color: "var(--text-muted)" }}>
                        LinkedIn
                      </div>
                      <a
                        href={siteConfig.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fw-semibold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        Connect on LinkedIn
                      </a>
                    </div>
                  </div>

                  <hr style={{ borderColor: "var(--border-subtle)", opacity: 1 }} />

                  <div className="d-flex align-items-center gap-3">
                    <MapPin size={18} style={{ color: "var(--accent-deep)" }} />
                    <span className="small fw-medium">{siteConfig.location}</span>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <Globe size={18} style={{ color: "var(--accent-deep)" }} />
                    <span className="small fw-medium">
                      {siteConfig.availability}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="surface-card p-4 p-md-5">
                <h2 className="h4 mb-2">Send a Message</h2>
                <p className="small mb-4">
                  Fill out the form below. Frontend validation is enabled and
                  ready for email service integration.
                </p>
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
