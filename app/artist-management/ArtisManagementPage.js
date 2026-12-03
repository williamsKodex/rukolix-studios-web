"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Plus,
  Minus,
  Handshake,
  Wallet,
  Megaphone,
  Users,
  Accessibility,
  PartyPopper,
  Utensils,
  Wine,
  Gift,
} from "lucide-react";
import RootLayout from "@/Components/RootLayouts";
import ArtistHero from "@/Components/artist/ArtistHero";
import WhatArtistManagementSection from "@/Components/artist/Whatartistmanagementsection";
import IndustryRealitySection from "@/Components/artist/Industryrealitysection";
import EngagementSection from "@/Components/artist/EngagementSection";
import FAQSection from "@/Components/artist/FAQSection";
import EventSection from "@/Components/artist/EventSection";

/* ------------------------------------------------------------------ */
/* Illustration primitives                                           */
/* Abstract SVGs standing in for real media assets                   */
/* ------------------------------------------------------------------ */

function GroupIllustration({ className = "" }) {
  return (
    <svg
      viewBox="0 0 600 420"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of a group of artists"
    >
      <rect width="600" height="420" fill="#15151F" />
      <circle cx="300" cy="150" r="200" fill="#E8B33D" opacity="0.06" />
      {[
        { x: 120, c: "#E8B33D", h: 250 },
        { x: 215, c: "#FF4D6D", h: 300 },
        { x: 310, c: "#F5F3EE", h: 330 },
        { x: 405, c: "#FF4D6D", h: 290 },
        { x: 495, c: "#E8B33D", h: 260 },
      ].map((f, i) => (
        <g key={i}>
          <circle
            cx={f.x}
            cy={420 - f.h - 34}
            r="26"
            fill={f.c}
            opacity="0.9"
          />
          <path
            d={`M${f.x - 42} 420 C${f.x - 42} ${420 - f.h + 40}, ${f.x + 42} ${420 - f.h + 40}, ${f.x + 42} 420 Z`}
            fill={f.c}
            opacity="0.9"
          />
        </g>
      ))}
    </svg>
  );
}

function MeetingIllustration({ className = "" }) {
  return (
    <svg
      viewBox="0 0 600 480"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of an artist manager and an artist in conversation"
    >
      <rect width="600" height="480" fill="#15151F" />
      <circle cx="180" cy="420" r="160" fill="#FF4D6D" opacity="0.08" />
      <circle cx="440" cy="420" r="180" fill="#E8B33D" opacity="0.08" />

      {/* left figure */}
      <circle cx="210" cy="190" r="34" fill="#E8B33D" />
      <path d="M150 470 C150 300 270 300 270 470 Z" fill="#E8B33D" />

      {/* right figure */}
      <circle cx="400" cy="180" r="34" fill="#FF4D6D" />
      <path d="M338 470 C338 290 462 290 462 470 Z" fill="#FF4D6D" />

      {/* connecting line */}
      <path
        d="M244 250 Q305 210 366 250"
        stroke="#F5F3EE"
        strokeOpacity="0.35"
        strokeWidth="2"
        fill="none"
        strokeDasharray="6 8"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Data Structure                                                      */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Page Component                                                     */
/* ------------------------------------------------------------------ */

export default function ArtistManagementPage() {
  const [industryExpanded, setIndustryExpanded] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-black">
      {/* ================================================================ */}
      {/* 1. Hero Section                                                  */}
      {/* ================================================================ */}
      <ArtistHero
        HERO_IMAGE={{
          src: "https://jobs.netflixhouse.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2FWelcome_To_Hawkins.156zfbf5q.bs_.png&w=1920&q=75",
          alt: "About Us",
        }}
      />
      {/* ================================================================ */}
      {/* 2. What Artist Management Is                                      */}
      {/* ================================================================ */}
      <WhatArtistManagementSection />

      {/* ================================================================ */}
      {/* 3. Industry Position — Problem / Solution                        */}
      {/* ================================================================ */}
      <IndustryRealitySection />

      {/* ================================================================ */}
      {/* 4. Artist Engagement                                              */}
      {/* ================================================================ */}
      <EngagementSection />

      {/* ================================================================ */}
      {/* 5. FAQ                                                           */}
      {/* ================================================================ */}
      <FAQSection />

      {/* ================================================================ */}
      {/* 6. Call To Action                                                */}
      {/* ================================================================ */}
      <EventSection />
    </div>
  );
}
