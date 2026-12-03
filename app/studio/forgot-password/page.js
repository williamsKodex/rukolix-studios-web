"use client";

import { useState } from "react";
import Link from "next/link";
import { forgotPassword } from "@/lib/api/distributorAuth";
import { ApiError } from "@/lib/api/client";
import AuthShell, { authInputClass } from "@/Components/studio/AuthShell";

export default function StudioForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [sentTo, setSentTo] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await forgotPassword({ email: email.trim() });
      setSentTo(email.trim());
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const footer = (
    <Link
      href="/studio/login"
      className="text-[#8FF0C0] hover:text-[#a8f5cf] transition-colors"
    >
      Back to sign in
    </Link>
  );

  if (sentTo) {
    return (
      <AuthShell
        title="Check your email"
        subtitle={`If an account exists for ${sentTo}, we've sent a link to reset your password. It expires in 60 minutes.`}
        footer={footer}
      >
        <p className="text-xs text-[#6f7d75] mb-4">
          Didn&apos;t get it? Check your spam folder, or try again in a minute.
        </p>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="w-full border border-white/[0.1] hover:border-[#8FF0C0]/50 text-sm text-[#f5f7f2] rounded-lg py-2.5 transition-colors"
        >
          Use a different email
        </button>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter the email for your Studio account and we'll send you a link to reset it."
      footer={footer}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs text-[#93a399] mb-1.5">Email</label>
          <input
            type="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authInputClass}
            placeholder="you@example.com"
          />
        </div>

        {error && (
          <p className="text-sm text-[#ff9d85] bg-[#2a140d]/60 border border-[#ff7a59]/25 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full auth-submit-btn disabled:opacity-60 disabled:cursor-not-allowed text-[#08120d] font-medium text-sm rounded-lg py-2.5 transition-all duration-200"
        >
          {submitting ? "Sending…" : "Send reset link"}
        </button>
      </form>
    </AuthShell>
  );
}
