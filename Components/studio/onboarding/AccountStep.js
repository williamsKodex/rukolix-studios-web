"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Field, PrimaryButton, firstErrors, inputCls } from "./ui";

function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, s);
}
const STRENGTH = [
  ["Too short", "bg-red-500"],
  ["Weak", "bg-red-500"],
  ["Fair", "bg-amber-500"],
  ["Good", "bg-lime-500"],
  ["Strong", "bg-emerald-500"],
];

/**
 * Step 1: create the Studio account (existing POST /register). On success
 * the AuthContext holds the session and the wizard moves on by itself.
 */
export default function AccountStep({ presetType }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ contact_name: "", email: "", phone: "", password: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const s = form.password ? strength(form.password) : -1;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await register({
        contact_name: form.contact_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
        password_confirmation: form.password,
        type: presetType,
      });
    } catch (err) {
      const fe = firstErrors(err);
      setErrors(Object.keys(fe).length ? fe : { _: err.message });
      setBusy(false);
    }
  };

  const icon = (Icon) => <Icon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />;

  return (
    <form onSubmit={submit} className="max-w-lg">
      <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Create your partner account</h2>
      <p className="mt-2 text-sm text-zinc-400">
        This is your login for Rukolix Studios. Next you&apos;ll set up your channel — you can be in Studio in a few minutes.
      </p>

      <div className="mt-8 space-y-4">
        <Field label="Full name" error={errors.contact_name}>
          <div className="relative">
            {icon(User)}
            <input className={`${inputCls} pl-9`} value={form.contact_name} onChange={set("contact_name")} autoComplete="name" required maxLength={150} />
          </div>
        </Field>
        <Field label="Work email" error={errors.email}>
          <div className="relative">
            {icon(Mail)}
            <input type="email" className={`${inputCls} pl-9`} value={form.email} onChange={set("email")} autoComplete="email" required />
          </div>
        </Field>
        <Field label="Phone number" hint="Optional — for account security and payout questions" error={errors.phone}>
          <div className="relative">
            {icon(Phone)}
            <input type="tel" className={`${inputCls} pl-9`} value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="+234 800 000 0000" />
          </div>
        </Field>
        <Field label="Password" error={errors.password}>
          <div className="relative">
            {icon(Lock)}
            <input
              type={show ? "text" : "password"}
              className={`${inputCls} pl-9 pr-10`}
              value={form.password}
              onChange={set("password")}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
            >
              {show ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {s >= 0 && (
            <div className="mt-2 flex items-center gap-3">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full ${i < s ? STRENGTH[s][1] : "bg-white/[0.08]"}`} />
                ))}
              </div>
              <span className="w-16 text-right text-[11px] text-zinc-500">{form.password.length < 8 ? STRENGTH[0][0] : STRENGTH[s][0]}</span>
            </div>
          )}
        </Field>
      </div>

      {errors._ && <p className="mt-4 text-sm text-red-400">{errors._}</p>}

      <PrimaryButton type="submit" busy={busy} className="mt-8 w-full py-3" disabled={form.password.length < 8}>
        Create account and continue
      </PrimaryButton>

      <p className="mt-4 text-center text-[12px] leading-relaxed text-zinc-500">
        By continuing you agree to Rukolix&apos;s terms of use. You&apos;ll review and sign the partner agreement later in setup.
      </p>
      <p className="mt-6 text-center text-sm text-zinc-400">
        Already have an account?{" "}
        <Link href="/studio/login?next=/studio/onboarding" className="font-medium text-[#E8B33D] hover:text-[#f3cf7a]">
          Sign in
        </Link>
      </p>
    </form>
  );
}
