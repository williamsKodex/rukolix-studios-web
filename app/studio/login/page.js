"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";
import Image from "next/image";

export default function StudioLoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const { login, distributor, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Already signed in
  useEffect(() => {
    if (!loading && distributor) {
      window.location.replace(searchParams.get("next") || "/studio");
    }
  }, [loading, distributor, searchParams]);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(form);
      router.push(searchParams.get("next") || "/studio");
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

  // Avoid flashing the login form for someone who's already signed in.
  if (loading || distributor) {
    return (
      <div className="min-h-screen bg-[#070a08] flex items-center justify-center">
        <span className="text-[#93a399] text-sm">Loading Studio…</span>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#070a08] text-white flex items-center justify-center px-4 overflow-hidden">
      {/* Ambient backlight glow behind the card */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full blur-[110px] opacity-40 login-glow-mint"
      />

      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -right-24 w-[420px] h-[420px] rounded-full blur-[110px] opacity-30 login-glow-coral"
      />

      <div className="relative w-full max-w-sm login-card-enter">
        <Link
          href={"/"}
          className="flex cursor-pointer items-center justify-center gap-1.5 mb-8 text-2xl tracking-tight"
        >
          <Image
            src="/rukolix-studios-logo.png"
            alt="Studio Logo"
            width={90}
            height={20}
            className="h-[100px] w-[100px] object-contain"
            priority
          />
        </Link>

        {/* Animated gradient border wrapper */}
        <div className="relative rounded-[26px] p-px overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-[-60%] login-border-sweep"
          />

          <div className="relative rounded-[25px] bg-[#0d1310]/70 backdrop-blur-xl border border-white/[0.06] p-6">
            <h1 className="text-lg font-semibold mb-1">Sign in</h1>

            <p className="text-sm text-[#93a399] mb-6">
              Access your Creator or Producer Studio.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label className="block text-xs text-[#93a399] mb-1.5">
                  Email
                </label>

                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={update("email")}
                  className="w-full bg-[#0a0f0c] border border-white/[0.08] focus:border-[#8FF0C0]/60 rounded-lg px-3 py-2.5 text-sm text-[#f5f7f2] placeholder-[#5c6a61] outline-none transition-shadow duration-200 focus:shadow-[0_0_0_3px_rgba(143,240,192,0.15)]"
                  placeholder="you@example.com"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs text-[#93a399] mb-1.5">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={form.password}
                    onChange={update("password")}
                    className="w-full bg-[#0a0f0c] border border-white/[0.08] focus:border-[#8FF0C0]/60 rounded-lg px-3 py-2.5 pr-11 text-sm text-[#f5f7f2] placeholder-[#5c6a61] outline-none transition-shadow duration-200 focus:shadow-[0_0_0_3px_rgba(143,240,192,0.15)]"
                    placeholder="••••••••"
                  />

                  {/* Show / Hide Password */}
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    title={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6f7d75] hover:text-[#8FF0C0] transition-colors"
                  >
                    {showPassword ? (
                      // Eye with slash
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                        <path d="M9.9 4.2A10.7 10.7 0 0 1 12 4c5.2 0 8.8 4 10 8-0.4 1.2-1.1 2.5-2.1 3.6" />
                        <path d="M6.6 6.6C4.7 7.9 3.4 10 2 12c1.2 4 4.8 8 10 8 1.5 0 2.8-.3 4-.9" />
                      </svg>
                    ) : (
                      // Normal eye
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                        <circle cx="12" cy="12" r="2.5" />
                      </svg>
                    )}
                  </button>
                </div>

                <div className="mt-2 text-right">
                  <Link
                    href="/studio/forgot-password"
                    className="text-xs text-[#8FF0C0] hover:text-[#a8f5cf] transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              {error && (
                <p className="text-sm text-[#ff9d85] bg-[#2a140d]/60 border border-[#ff7a59]/25 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full login-submit-btn disabled:opacity-60 disabled:cursor-not-allowed text-[#08120d] font-medium text-sm rounded-lg py-2.5 transition-all duration-200"
              >
                {submitting ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center text-sm text-[#6f7d75] mt-6">
          New to Rukolix Studio?{" "}
          <Link
            href="/studio/onboarding"
            className="text-[#8FF0C0] hover:text-[#a8f5cf] transition-colors"
          >
            Create an account
          </Link>
        </p>
      </div>

      <style jsx>{`
        .login-brand-gradient {
          background: linear-gradient(90deg, #ae8ff0, #f24e4e);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .login-glow-mint {
          background: radial-gradient(circle, #948ff0 0%, transparent 70%);
          animation: login-pulse 7s ease-in-out infinite;
        }

        .login-glow-coral {
          background: radial-gradient(circle, #ff5959 0%, transparent 70%);
          animation: login-pulse 7s ease-in-out infinite;
          animation-delay: 2.5s;
        }

        @keyframes login-pulse {
          0%,
          100% {
            opacity: 0.25;
            transform: scale(1);
          }

          50% {
            opacity: 0.45;
            transform: scale(1.08);
          }
        }

        .login-border-sweep {
          background: conic-gradient(
            from 0deg,
            transparent 0deg,
            rgba(151, 143, 240, 0.9) 25deg,
            transparent 70deg,
            transparent 180deg,
            rgba(242, 78, 78, 0.7) 205deg,
            transparent 250deg,
            transparent 360deg
          );

          animation: login-spin 6s linear infinite;
        }

        @keyframes login-spin {
          to {
            transform: rotate(360deg);
          }
        }

        .login-submit-btn {
          background: linear-gradient(90deg, #8f8ff0, #f24e4e);
          box-shadow: 0 0 0 rgba(143, 240, 192, 0);
        }

        .login-submit-btn:hover:not(:disabled) {
          box-shadow: 0 0 22px rgba(240, 143, 143, 0.45);
          transform: translateY(-1px);
        }

        .login-card-enter {
          animation: login-card-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        @keyframes login-card-in {
          from {
            opacity: 0;
            transform: translateY(14px) scale(0.97);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .login-glow-mint,
          .login-glow-coral,
          .login-border-sweep,
          .login-card-enter {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
