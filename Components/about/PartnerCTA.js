"use client";

import { motion } from "framer-motion";
import Link from "next/link";

function FadeUp({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function PartnerCTA() {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#2a0a1e] to-black px-6 py-20 text-center sm:px-10 md:py-28">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        animate={{ opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background:
            "radial-gradient(45% 45% at 50% 40%, rgba(255,95,162,0.25) 0%, transparent 70%)",
        }}
      />

      <FadeUp className="relative mx-auto max-w-2xl">
        <h2 className="font-display text-3xl uppercase leading-[0.95] tracking-tight text-white sm:text-5xl">
          Let's Build the Next Chapter Together
        </h2>
        <p className="mt-4 text-base text-slate-300 sm:text-lg">
          Whether you're backing our next round, distributing a title,
          sponsoring an experience, or ready for streaming there's a seat at the
          table for you.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">
          <Link
            href="/partners/distribute"
            className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-black transition-transform hover:scale-[1.03] active:scale-[0.98] sm:text-base"
          >
            Distribute Content
          </Link>
          <Link
            href="/investors"
            className="rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold text-white transition-transform hover:scale-[1.03] hover:bg-white/10 active:scale-[0.98] sm:text-base"
          >
            Sponsor an Experience
          </Link>
          <button
            onClick={() =>
              (window.location.href = "https://rukolix.net/browse")
            }
            className="rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold text-white transition-transform hover:scale-[1.03] hover:bg-white/10 active:scale-[0.98] sm:text-base"
          >
            Start Streaming
          </button>
        </div>
      </FadeUp>
    </section>
  );
}
