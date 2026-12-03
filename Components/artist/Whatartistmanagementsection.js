"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Illustration — stand-in for real photography. Swap the <img> in     */
/* place of <MeetingIllustration /> below once you have a real photo.  */
/* ------------------------------------------------------------------ */
function MeetingIllustration({ className = "" }) {
  return (
    <svg
      viewBox="0 0 600 480"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of an artist manager and an artist in conversation"
    >
      <rect width="600" height="480" fill="#0f0f1400" />
      <circle cx="180" cy="420" r="160" fill="#FF4D6D" opacity="0.10" />
      <circle cx="440" cy="420" r="180" fill="#8FF5C4" opacity="0.08" />

      {/* left figure */}
      <circle cx="210" cy="190" r="34" fill="#8FF5C4" />
      <path d="M150 470 C150 300 270 300 270 470 Z" fill="#8FF5C4" />

      {/* right figure */}
      <circle cx="400" cy="180" r="34" fill="#FF4D6D" />
      <path d="M338 470 C338 290 462 290 462 470 Z" fill="#FF4D6D" />

      {/* connecting line — the "deal" */}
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

const fadeInLeft = {
  hidden: { opacity: 0, x: -24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const fadeInRight = {
  hidden: { opacity: 0, x: 24, scale: 0.98 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.6, ease: "easeOut", delay: 0.1 },
  },
};

export default function WhatArtistManagementSection() {
  return (
    <section className="bg-black max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="grid sm:grid-cols-2 gap-10 sm:gap-16 items-center">
        <motion.div
          variants={fadeInLeft}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
        >
          <h2 className="font-extrabold uppercase text-3xl sm:text-4xl md:text-5xl tracking-tight leading-[1.05] mb-6 text-[#8FF5C4]">
            What Actors Management
            <br />
            Means Here
          </h2>
          <p className="text-[#d4d4d8] text-sm sm:text-base leading-relaxed max-w-md">
            It’s representation—built the way music labels represent and manage
            musicians. Rukolix studios signs you directly and provides you with
            continuous compensation for as long as you remain actively working
            with us. You continue earning while we represent you in production
            and acting opportunities, negotiate on your behalf, and help secure
            and manage endorsement and brand partnership deals.
          </p>
          <a
            href="#join"
            className="inline-flex items-center gap-2 bg-[#E8B33D] hover:bg-[#f2c15a] text-[#0B0B14] text-sm font-semibold py-3 px-6 rounded-full transition-colors"
          >
            Become a signed actor
            <ArrowUpRight size={16} />
          </a>
        </motion.div>

        <motion.div
          variants={fadeInRight}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          className="relative rounded-[28px] p-[3px] bg-gradient-to-br from-[#ff5f8f] to-[#e11d2e] shadow-[0_0_40px_-8px_rgba(225,29,46,0.55)]"
        >
          <div className="rounded-[25px] overflow-hidden aspect-[5/4] sm:aspect-[16/10] bg-black">
            <MeetingIllustration className="w-full h-full object-cover" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
