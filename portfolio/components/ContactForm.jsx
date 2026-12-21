"use client";

import { useState } from "react";
import { Send, Info } from "lucide-react";

const initialForm = {
  fullName: "",
  email: "",
  subject: "",
  message: "",
};

export default function ContactForm() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!form.subject.trim()) {
      nextErrors.subject = "Please add a short subject.";
    }
    if (!form.message.trim() || form.message.trim().length < 15) {
      nextErrors.message = "Please write a message of at least 15 characters.";
    }
    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (submittedNotice) {
      setSubmittedNotice(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmittedNotice(true);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-12 col-sm-6">
          <label htmlFor="fullName" className="form-label-custom">
            Full Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            value={form.fullName}
            onChange={handleChange}
            placeholder="Your name"
            className={`form-input-custom ${errors.fullName ? "is-invalid" : ""}`}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
          />
          {errors.fullName && (
            <span id="fullName-error" className="form-error" role="alert">
              {errors.fullName}
            </span>
          )}
        </div>

        <div className="col-12 col-sm-6">
          <label htmlFor="email" className="form-label-custom">
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className={`form-input-custom ${errors.email ? "is-invalid" : ""}`}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <span id="email-error" className="form-error" role="alert">
              {errors.email}
            </span>
          )}
        </div>

        <div className="col-12">
          <label htmlFor="subject" className="form-label-custom">
            Subject
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            value={form.subject}
            onChange={handleChange}
            placeholder="Project inquiry, collaboration, or question"
            className={`form-input-custom ${errors.subject ? "is-invalid" : ""}`}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? "subject-error" : undefined}
          />
          {errors.subject && (
            <span id="subject-error" className="form-error" role="alert">
              {errors.subject}
            </span>
          )}
        </div>

        <div className="col-12">
          <label htmlFor="message" className="form-label-custom">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            value={form.message}
            onChange={handleChange}
            placeholder="Tell me about your project, timeline, and goals..."
            className={`form-input-custom ${errors.message ? "is-invalid" : ""}`}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "message-error" : undefined}
          />
          {errors.message && (
            <span id="message-error" className="form-error" role="alert">
              {errors.message}
            </span>
          )}
        </div>

        {submittedNotice && (
          <div className="col-12">
            <div
              role="status"
              className="p-3 rounded-3 d-flex align-items-start gap-2"
              style={{
                backgroundColor: "var(--accent-soft)",
                border: "1px solid var(--accent-border)",
                color: "var(--text-primary)",
                fontSize: "0.9rem",
              }}
            >
              <Info size={18} className="flex-shrink-0 mt-1" style={{ color: "var(--accent-deep)" }} />
              <span>
                Your message passed validation, but this frontend form is not
                connected to an email backend yet. Please reach out directly via
                the email or social links on this page.
              </span>
            </div>
          </div>
        )}

        <div className="col-12 pt-2">
          <button type="submit" className="btn-brand btn-brand-primary w-100 w-sm-auto">
            Validate &amp; Send Message
            <Send size={16} />
          </button>
        </div>
      </div>
    </form>
  );
}
