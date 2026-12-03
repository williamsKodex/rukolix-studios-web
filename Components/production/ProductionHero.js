"use client";

import { Menu, Play } from "lucide-react";
import RotatingPosterCarousel from "./RotatingPosterCarousel";
// import RotatingPosterCarousel from "./RotatingPosterCarousel";

/**
 * HeroBanner
 * Streaming-platform hero section: brandmark, feature title, watch-trailer
 * CTA, primary nav row, and a rotating poster stack anchored where a
 * static character image would normally sit.
 *
 * Layout / composition intentionally mirrors a Disney+-style hero:
 * top-left wordmark, top-right menu icon, centered eyebrow + title stack
 * over a painterly background, pill CTA, and a bottom nav row.
 * Branding text below is placeholder — swap BRAND / TITLE for your own.
 */

const NAV_ITEMS = ["Movies", "Series", "Dramas", "Games"];
const BRAND = "";
const TITLE_EYEBROW = "Rukolix Catalogue";
const TITLE_MAIN = "Unlimited movies, TV shows, and more";

export default function ProductionHero() {
  return (
    <section className="relative isolate min-h-[640px] w-full overflow-hidden bg-[#0b0e14] text-white">
      {/* ---------- painterly background ---------- */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[#0b0e14]" />
        <div className="absolute -left-24 top-0 h-[520px] w-[520px] rounded-full bg-fuchsia-700/30 blur-[110px]" />
        <div className="absolute right-0 top-1/4 h-[460px] w-[460px] rounded-full bg-teal-500/25 blur-[110px]" />
        <div className="absolute bottom-0 left-1/3 h-[420px] w-[420px] rounded-full bg-amber-500/20 blur-[120px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/40 to-black" />
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.08]"
          viewBox="0 0 800 600"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {Array.from({ length: 10 }).map((_, i) => (
            <path
              key={i}
              d={`M ${i * 90} 600 C ${i * 90 + 40} 400, ${i * 90 - 20} 250, ${
                i * 90 + 60
              } 0`}
              stroke="white"
              strokeWidth="2"
              fill="none"
            />
          ))}
        </svg>
      </div>

      {/* ---------- top bar ---------- */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-25 sm:px-25 sm:pt-25">
        <span className="text-lg font-extrabold tracking-wide text-white sm:text-xl">
          {BRAND}
        </span>
        <button
          aria-label="Open menu"
          className="rounded-md p-2 text-white/90 transition hover:bg-white/10"
        ></button>
      </div>

      {/* ---------- main content ---------- */}
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-6 pb-10 pt-6 sm:px-10 md:flex-row md:items-end md:justify-between md:pt-10">
        {/* text block */}
        <div className="flex w-full flex-col items-center text-center md:items-start md:text-left">
          <span className="text-sm font-semibold tracking-[0.35em] text-white/80">
            {BRAND}
          </span>

          <div className="mt-4 flex items-center gap-4">
            <span className="hidden h-px w-10 bg-white/40 sm:block" />
            <span className="text-sm font-medium tracking-[0.5em] text-white/70">
              {TITLE_EYEBROW}
            </span>
            <span className="hidden h-px w-10 bg-white/40 sm:block" />
          </div>

          <div className="max-w-200">
            <h1
              className="mt-2 bg-gradient-to-b from-amber-100 via-amber-300 to-amber-600 bg-clip-text text-6xl font-black leading-[0.9] tracking-tight text-transparent drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)] sm:text-7xl md:text-8xl"
              style={{ WebkitTextStroke: "1px rgba(49, 10, 120, 0.25)" }}
            >
              {TITLE_MAIN}
            </h1>
          </div>

          <button className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-fuchsia-900/40 transition hover:brightness-110 active:scale-[0.98]">
            <Play size={16} fill="currentColor" />
            Watch Trailers
          </button>
        </div>

        {/* rotating poster stack — sits where the static character image was */}
        <div className="mt-2 flex w-full justify-center md:mt-0 md:w-auto md:justify-end">
          <RotatingPosterCarousel />
        </div>
      </div>

      {/* ---------- bottom nav ---------- */}
      <nav className="relative z-10 flex items-center justify-center gap-8 border-t border-white/10 px-6 py-5 sm:gap-12">
        {NAV_ITEMS.map((item) => (
          <button
            key={item}
            className="text-sm font-semibold text-white/80 transition hover:text-white"
          >
            {item}
          </button>
        ))}
      </nav>
    </section>
  );
}
