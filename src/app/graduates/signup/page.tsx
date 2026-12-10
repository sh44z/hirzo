"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";

export default function GraduateSignupPage() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function submitSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/graduates", {
        method: "POST",
        body: new FormData(event.currentTarget),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not submit your signup.");
      }
      setSubmitted(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not submit your signup. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link className="brand" href="/">
        <Image
          src="/hirzologo.jpg"
          alt="Hirzo"
          width={90}
          height={52}
          unoptimized
          className="brand-logo"
        />
      </Link>
      <section className="auth-card">
        <div className="eyebrow">EARLY-CAREER TALENT</div>
        {submitted ? (
          <div className="application-success">
            <div className="board-empty-icon">✳</div>
            <h1>You’re on your way.</h1>
            <p>
              Thanks for signing up. Hirzo’s recruitment team has received your
              CV and will be in touch if a suitable opportunity comes up.
            </p>
            <Link href="/" className="button button-dark button-full">
              Back to Hirzo <span>→</span>
            </Link>
          </div>
        ) : (
          <>
            <h1>Start your sales career.</h1>
            <p className="muted">
              Sign up as a fresh graduate and share your CV with Hirzo’s
              recruitment team for upcoming entry-level opportunities.
            </p>
            <form onSubmit={submitSignup} className="form-stack">
              <label>
                Full name
                <input name="fullName" required minLength={2} maxLength={120} autoComplete="name" />
              </label>
              <label>
                Email address
                <input name="email" type="email" required maxLength={254} autoComplete="email" />
              </label>
              <label>
                Phone number <span className="optional-label">Optional</span>
                <input name="phone" type="tel" maxLength={40} autoComplete="tel" />
              </label>
              <label>
                Degree or course <span className="optional-label">Optional</span>
                <input name="degree" maxLength={160} placeholder="e.g. Business Management" />
              </label>
              <label>
                Graduation year <span className="optional-label">Optional</span>
                <input name="graduationYear" type="number" min="1950" max="2100" />
              </label>
              <label>
                Upload your CV
                <span className="optional-label">PDF or Word document · 4 MB max</span>
                <input
                  name="cvFile"
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  required
                />
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button
                className="button button-dark button-full"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Sending your CV…" : "Sign up and send my CV"}
                <span>→</span>
              </button>
              <p className="auth-footnote">
                Your details and CV will be available to Hirzo’s recruitment
                team in backoffice.
              </p>
            </form>
          </>
        )}
      </section>
      <Link href="/" className="back-link">← Back to the job board</Link>
    </main>
  );
}
