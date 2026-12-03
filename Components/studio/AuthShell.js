"use client";

import Link from "next/link";
import Image from "next/image";

/**
 * Shared visual shell for the Studio's signed-out auth screens
 * (forgot password / reset password). Mirrors the look of /studio/login.
 */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="relative min-h-screen bg-[#070a08] text-white flex items-center justify-center px-4 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full blur-[110px] opacity-40 auth-glow-violet"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -right-24 w-[420px] h-[420px] rounded-full blur-[110px] opacity-30 auth-glow-coral"
      />

      <div className="relative w-full max-w-sm auth-card-enter">
        <Link
          href="/"
          className="flex cursor-pointer items-center justify-center gap-1.5 mb-8"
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

        <div className="relative rounded-[26px] p-px overflow-hidden">
          <div aria-hidden className="absolute inset-[-60%] auth-border-sweep" />
          <div className="relative rounded-[25px] bg-[#0d1310]/70 backdrop-blur-xl border border-white/[0.06] p-6">
            <h1 className="text-lg font-semibold mb-1">{title}</h1>
            {subtitle && (
              <p className="text-sm text-[#93a399] mb-6">{subtitle}</p>
            )}
            {children}
          </div>
        </div>

        {footer && (
          <p className="text-center text-sm text-[#6f7d75] mt-6">{footer}</p>
        )}
      </div>

      <style jsx global>{`
        .auth-glow-violet {
          background: radial-gradient(circle, #948ff0 0%, transparent 70%);
          animation: auth-pulse 7s ease-in-out infinite;
        }
        .auth-glow-coral {
          background: radial-gradient(circle, #ff5959 0%, transparent 70%);
          animation: auth-pulse 7s ease-in-out infinite;
          animation-delay: 2.5s;
        }
        @keyframes auth-pulse {
          0%, 100% { opacity: 0.25; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(1.08); }
        }
        .auth-border-sweep {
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
          animation: auth-spin 6s linear infinite;
        }
        @keyframes auth-spin {
          to { transform: rotate(360deg); }
        }
        .auth-submit-btn {
          background: linear-gradient(90deg, #8f8ff0, #f24e4e);
        }
        .auth-submit-btn:hover:not(:disabled) {
          box-shadow: 0 0 22px rgba(240, 143, 143, 0.45);
          transform: translateY(-1px);
        }
        .auth-card-enter {
          animation: auth-card-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @keyframes auth-card-in {
          from { opacity: 0; transform: translateY(14px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .auth-glow-violet, .auth-glow-coral, .auth-border-sweep, .auth-card-enter {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

export const authInputClass =
  "w-full bg-[#0a0f0c] border border-white/[0.08] focus:border-[#8FF0C0]/60 rounded-lg px-3 py-2.5 text-sm text-[#f5f7f2] placeholder-[#5c6a61] outline-none transition-shadow duration-200 focus:shadow-[0_0_0_3px_rgba(143,240,192,0.15)]";
