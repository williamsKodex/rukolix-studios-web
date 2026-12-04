"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getInvitation, acceptInvitation } from "@/lib/api/studioOperations";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/context/AuthContext";
import AuthShell, { authInputClass } from "@/Components/studio/AuthShell";

/*
 * Team invitation and set-password link (Studios Phase 7). The emailed link
 * carries a one-time token; accepting it sets the person's own password and
 * signs them in to the partner's Studio.
 */

export default function StudioInvitePage() {
  return (
    <Suspense fallback={null}>
      <InviteForm />
    </Suspense>
  );
}

const linkClass = "text-[#8FF0C0] hover:text-[#a8f5cf] transition-colors";

function InviteForm() {
  const token = useSearchParams().get("token") || "";
  const { signInWithToken } = useAuth();
  const [invite, setInvite] = useState(null); // { data } | { error }
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    getInvitation(token)
      .then((res) => !cancelled && setInvite({ data: res.data }))
      .catch((err) => !cancelled && setInvite({ error: err instanceof ApiError ? err.message : "This link can't be opened right now." }));
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords don't match.");

    setSubmitting(true);
    try {
      const res = await acceptInvitation(token, { name: name || undefined, password, password_confirmation: confirm });
      signInWithToken(res);
      window.location.replace("/studio");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  const failed = !token || invite?.error;
  if (failed) {
    return (
      <AuthShell
        title="This link doesn't work"
        subtitle={invite?.error || "The link is missing information. Open it again from your email."}
        footer={
          <Link href="/studio/login" className={linkClass}>
            Go to sign in
          </Link>
        }
      >
        <p className="text-center text-sm text-[#93a399]">Ask the Studio owner to send you a new invitation.</p>
      </AuthShell>
    );
  }

  if (!invite) {
    return <AuthShell title="Opening your invitation…" subtitle=" " />;
  }

  const d = invite.data;
  const reset = d.is_password_reset;

  return (
    <AuthShell
      title={reset ? "Set a new password" : `Join ${d.account}`}
      subtitle={reset ? `Choose a new password for ${d.email} on ${d.account}.` : `You've been invited as ${d.role_label}. Set a password for ${d.email} to sign in.`}
      footer={
        <Link href="/studio/login" className={linkClass}>
          Already set up? Sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {!reset && !d.name && (
          <div>
            <label className="mb-1.5 block text-xs text-[#93a399]">Your name</label>
            <input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={authInputClass} autoComplete="name" />
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-xs text-[#93a399]">Password</label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authInputClass}
            placeholder="At least 8 characters"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-[#93a399]">Confirm password</label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={authInputClass}
          />
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full auth-submit-btn rounded-lg py-2.5 text-sm font-medium text-[#08120d] transition-all duration-200 disabled:opacity-60"
        >
          {submitting ? "Signing you in…" : reset ? "Save password and sign in" : "Accept invitation"}
        </button>
      </form>
    </AuthShell>
  );
}
