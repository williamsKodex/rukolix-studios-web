"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPassword } from "@/lib/api/distributorAuth";
import { ApiError } from "@/lib/api/client";
import AuthShell, { authInputClass } from "@/Components/studio/AuthShell";

export default function StudioResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const redirectTimer = useRef(null);

  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword({
        token,
        email,
        password,
        password_confirmation: confirm,
      });
      setDone(true);
      redirectTimer.current = setTimeout(
        () => router.push("/studio/login"),
        2500,
      );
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

  const linkClass = "text-[#8FF0C0] hover:text-[#a8f5cf] transition-colors";

  // Opened without the emailed link's params
  if (!token || !email) {
    return (
      <AuthShell
        title="Invalid reset link"
        subtitle="This link is missing information or has been changed. Request a new one to continue."
        footer={
          <Link href="/studio/login" className={linkClass}>
            Back to sign in
          </Link>
        }
      >
        <Link
          href="/studio/forgot-password"
          className="block text-center w-full auth-submit-btn text-[#08120d] font-medium text-sm rounded-lg py-2.5 transition-all duration-200"
        >
          Request a new link
        </Link>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell
        title="Password updated"
        subtitle="Your password has been reset. Taking you to sign in…"
      >
        <Link
          href="/studio/login"
          className="block text-center w-full auth-submit-btn text-[#08120d] font-medium text-sm rounded-lg py-2.5 transition-all duration-200"
        >
          Sign in now
        </Link>
      </AuthShell>
    );
  }

  const linkExpired = error && /invalid or has expired/i.test(error);

  return (
    <AuthShell
      title="Set a new password"
      subtitle={`Choose a new password for ${email}.`}
      footer={
        <Link href="/studio/login" className={linkClass}>
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs text-[#93a399] mb-1.5">
            New password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoFocus
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${authInputClass} pr-16`}
              placeholder="At least 8 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#6f7d75] hover:text-[#8FF0C0] transition-colors"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#93a399] mb-1.5">
            Confirm new password
          </label>
          <input
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={authInputClass}
            placeholder="Re-enter your password"
          />
        </div>

        {error && (
          <div className="text-sm text-[#ff9d85] bg-[#2a140d]/60 border border-[#ff7a59]/25 rounded-lg px-3 py-2">
            <p>{error}</p>
            {linkExpired && (
              <Link
                href="/studio/forgot-password"
                className="inline-block mt-1 underline"
              >
                Request a new link
              </Link>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full auth-submit-btn disabled:opacity-60 disabled:cursor-not-allowed text-[#08120d] font-medium text-sm rounded-lg py-2.5 transition-all duration-200"
        >
          {submitting ? "Updating…" : "Reset password"}
        </button>
      </form>
    </AuthShell>
  );
}
