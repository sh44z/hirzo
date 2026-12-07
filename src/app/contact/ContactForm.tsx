"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export type ContactService = "full_recruitment" | "hiring_training";

export default function ContactForm({
  initialService,
}: {
  initialService: ContactService;
}) {
  const [service, setService] = useState(initialService);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/contact-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          companyName: form.get("companyName"),
          email: form.get("email"),
          phone: form.get("phone"),
          service,
          message: form.get("message"),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not send your inquiry.");
      }
      setSent(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not send your inquiry.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="contact-page-card">
      <div className="eyebrow">TELL US WHAT YOU NEED</div>
      <h1>Contact us</h1>
      <p>
        Share a few details and our team will be in touch about your recruitment
        or training needs.
      </p>
      {sent ? (
        <div className="contact-success" role="status">
          <strong>Thanks for getting in touch.</strong>
          <p>
            Your inquiry has been sent to the Hirzo back office. We&apos;ll
            follow up with you.
          </p>
          <Link className="button button-dark" href="/">
            Back to Hirzo
          </Link>
        </div>
      ) : (
        <form
          className="form-stack"
          onSubmit={(event) => void submitInquiry(event)}
        >
          <label>
            What can we help with?
            <select
              value={service}
              onChange={(event) => {
                if (
                  event.target.value === "full_recruitment" ||
                  event.target.value === "hiring_training"
                ) {
                  setService(event.target.value);
                }
              }}
            >
              <option value="full_recruitment">Recruitment support</option>
              <option value="hiring_training">Hiring &amp; training</option>
            </select>
          </label>
          <div className="form-row">
            <label>
              Your name
              <input name="name" required minLength={2} maxLength={120} />
            </label>
            <label>
              Company
              <input
                name="companyName"
                required
                minLength={2}
                maxLength={120}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Work email
              <input type="email" name="email" required maxLength={254} />
            </label>
            <label>
              Phone (optional)
              <input type="tel" name="phone" maxLength={40} />
            </label>
          </div>
          <label>
            How can we help?
            <textarea
              name="message"
              required
              minLength={10}
              maxLength={2000}
              rows={5}
              placeholder="Tell us about the sales role or training you need."
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="button button-dark"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Sending…" : "Send inquiry"} <span>→</span>
          </button>
        </form>
      )}
    </section>
  );
}
