"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const SPONSOR_LINKS = [
  { label: "Rukolix Sponsors", href: "/investors/" },
  { label: "Rukolix Studios Careers", href: "/careers" },
];

const SECONDARY_LINKS_ROW_1 = [
  { label: "Sign Up for Rukolix", href: "https://www.rukolix.net" },
  { label: "Rukolix Shop", href: "https://shop.rukolix.net" },
  { label: "Media Center", href: "https://media.rukolix.net" },
];

const SECONDARY_LINKS_ROW_2 = [
  { label: "Terms and Conditions", href: "/terms" },
  { label: "Privacy", href: "#" },
  { label: "Code of Conduct", href: "#" },
];

// Each sponsor is a small render function so the same list can be repeated
// to build the scrolling track without duplicating JSX by hand.
const SPONSORS = [];

function InstagramIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M15.5 3h-2.2A4.3 4.3 0 0 0 9 7.3V10H7v3.2h2v7.8h3.4v-7.8h2.6l.5-3.2h-3.1V7.6c0-.9.4-1.5 1.6-1.5h1.6z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M14 3v10.6a2.9 2.9 0 1 1-2-2.75" />
      <path d="M14 3c.3 2.4 2 4.3 4.3 4.6V10c-1.6 0-3.1-.5-4.3-1.4" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10.5 9.3v5.4l4.6-2.7z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function MastercardMark() {
  return (
    <span className="inline-flex items-center" aria-label="Mastercard">
      <span className="w-6 h-6 rounded-full bg-[#EB001B]" />
      <span className="w-6 h-6 -ml-2.5 rounded-full bg-[#F79E1B] mix-blend-screen" />
    </span>
  );
}

/**
 * Auto-scrolling sponsor logo strip. Pauses while hovered, and toggles a
 * "sticky" pause on click/tap (so touch devices — which have no hover —
 * can pause it too). The sponsor list is repeated to build one seamless
 * "half" of the track, then that half is rendered twice back to back;
 * animating exactly -50% loops without a visible seam or jump.
 */
function SponsorsMarquee() {
  const [clickPaused, setClickPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isPaused = clickPaused || hovered;

  // Repeat the base sponsor list so the track comfortably fills wide
  // screens before it needs to loop. Add real sponsors to SPONSORS above
  // and this scales automatically.
  const half = Array.from({ length: 4 }, () => SPONSORS).flat();
  const track = [...half, ...half];

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-pressed={clickPaused}
        aria-label={
          clickPaused ? "Resume sponsors scroll" : "Pause sponsors scroll"
        }
        onClick={() => setClickPaused((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setClickPaused((prev) => !prev);
          }
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="mt-6 cursor-pointer overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
      >
        <div
          data-paused={isPaused ? "true" : "false"}
          className="sponsors-track flex w-max items-center gap-16"
        >
          {track.map((sponsor, index) => (
            <div
              key={`${sponsor.id}-${index}`}
              className="flex shrink-0 items-center gap-2.5"
            >
              {sponsor.render()}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes sponsors-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .sponsors-track {
          animation: sponsors-marquee 25s linear infinite;
        }
        .sponsors-track[data-paused="true"] {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .sponsors-track {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}

export default function Footer() {
  return (
    <footer className="bg-black">
      {/* Sponsors bar */}
      <div className="bg-[#171717] w-full px-4 py-10 sm:py-12 text-center border-b border-white/5">
        <p className="text-white text-sm font-bold tracking-wide">
          Meet Our Sponsors
        </p>

        <SponsorsMarquee />
      </div>

      {/* Main footer */}
      <div className="px-4 pt-12 pb-8 sm:pt-14 sm:pb-10 text-center">
        {/* Logo */}
        <Link
          href="/"
          className="inline-flex flex-col items-center leading-none"
        >
          <Image
            src="/rukolix-studios-logo.png"
            alt="Rukolix"
            width={100}
            height={40}
          />
        </Link>

        {/* Social icons */}
        <div className="mt-4 flex items-center justify-center gap-5 text-white/70">
          <a
            href="https://instagram.com/@rukolix"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="hover:text-white transition-colors"
          >
            <InstagramIcon />
          </a>
          <a
            href="https://facebook.com/@Officialrukolix"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="hover:text-white transition-colors"
          >
            <FacebookIcon />
          </a>
          <a
            href="https://tiktok.com/@rukolix"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
            className="hover:text-white transition-colors"
          >
            <TikTokIcon />
          </a>
          <a
            href="https://youtube.com/@rukolix"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube"
            className="hover:text-white transition-colors"
          >
            <YoutubeIcon />
          </a>
        </div>

        {/* Primary bold links */}
        <ul className="mt-7 flex flex-col items-center gap-3">
          {SPONSOR_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-white text-sm font-bold hover:text-white/70 transition-colors"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Secondary link rows */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 max-w-2xl mx-auto">
          {SECONDARY_LINKS_ROW_1.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-white/70 text-xs font-semibold hover:text-white transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 max-w-2xl mx-auto">
          {SECONDARY_LINKS_ROW_2.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-white/70 text-xs font-semibold hover:text-white transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="mt-2">
          <Link
            href="/cookie-preferences"
            className="text-white/70 text-xs font-semibold hover:text-white transition-colors"
          >
            Cookie Preferences
          </Link>
        </div>

        {/* Disclaimer */}
        {/* <p className="mt-6 max-w-3xl mx-auto text-[11px] leading-relaxed text-white/40">
          <sup className="mr-0.5">↑</sup>
          Ticket prices for each activation/experience vary based on date/time
          of entry and demand. Certain tickets may no longer be available at
          time of booking. Enter exact dates/times for specific pricing and
          availability. Subject to terms.
        </p> */}

        {/* Copyright */}
        <p className="mt-4 text-[11px] text-white/40">
          ©Rukolix Studios {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
