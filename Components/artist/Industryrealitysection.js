"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";

const SOLUTION_POINTS = [
  "An ongoing pay of what your titles earn — not just a one-time fee",
  "Sponsorship and brand deals negotiated on your behalf",
  "Contract terms in writing, not a verbal handshake on set",
  "You don't have to be a star to qualify",
];

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut", delay },
  }),
};

export default function IndustryRealitySection() {
  const [industryExpanded, setIndustryExpanded] = useState(false);

  return (
    <section className="relative border-y border-white/[0.06] bg-[#0E0E17] overflow-hidden">
      {/* ambient glow */}
      <div
        className="pointer-events-none absolute -top-32 left-1/4 h-[380px] w-[380px] rounded-full opacity-[0.10] blur-[110px]"
        style={{
          background: "radial-gradient(circle, #FF4D6D 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 right-1/4 h-[380px] w-[380px] rounded-full opacity-[0.10] blur-[110px]"
        style={{
          background: "radial-gradient(circle, #E8B33D 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="text-center mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] uppercase text-[#9B96A8] mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D6D]" />
            Industry insight
          </span>
          <h2 className="font-extrabold text-3xl sm:text-4xl md:text-5xl tracking-tight">
            The Nollywood/African reality
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
          {/* Problem card */}
          <motion.div
            variants={cardVariants}
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="rounded-3xl border border-[#FF4D6D]/40 bg-white/[0.03] backdrop-blur-sm p-7 sm:p-8 shadow-[0_0_45px_-12px_rgba(255,77,109,0.55)]"
          >
            <div className="w-11 h-11 rounded-full bg-[#FF4D6D]/10 flex items-center justify-center mb-5">
              <AlertTriangle size={20} className="text-[#FF4D6D]" />
            </div>
            <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#FF4D6D]">
              The problem
            </span>
            <p className="text-sm sm:text-[15px] text-[#F5F3EE]/85 leading-relaxed mt-3">
              Most Nigerian films are self-funded by individual producers, not
              studios, so there's no industry-wide pay scale, actors are paid
              one flat fee, once, and nothing more no matter how many times the
              film later airs, resells, or streams. The industry's own guilds
              have little power to enforce better terms, so a real income only
              starts once you're already famous enough to negotiate for
              yourself.
            </p>
          </motion.div>

          {/* Solution card */}
          <motion.div
            variants={cardVariants}
            custom={0.15}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="rounded-3xl border border-[#E8B33D]/40 bg-white/[0.03] backdrop-blur-sm p-7 sm:p-8 shadow-[0_0_45px_-12px_rgba(232,179,61,0.55)]"
          >
            <div className="w-11 h-11 rounded-full bg-[#E8B33D]/10 flex items-center justify-center mb-5">
              <Sparkles size={20} className="text-[#E8B33D]" />
            </div>
            <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#E8B33D]">
              The Rukolix Studios approach
            </span>
            <p className="text-sm sm:text-[15px] text-[#F5F3EE]/85 leading-relaxed mt-3 mb-5">
              We sign actors directly, the way music labels sign musicians, so
              your income doesn't stop the day filming wraps.
            </p>
            <ul className="space-y-2.5">
              {SOLUTION_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm text-[#F5F3EE]/80"
                >
                  <CheckCircle2
                    size={16}
                    className="text-[#E8B33D] shrink-0 mt-0.5"
                  />
                  <span className="leading-snug">{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <div className="text-center mt-10">
          <button
            onClick={() => setIndustryExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F3EE] hover:text-[#E8B33D] transition-colors cursor-pointer"
            aria-expanded={industryExpanded}
          >
            {industryExpanded ? "Show less" : "Learn more"}
            <ChevronDown
              size={16}
              className={`transition-transform duration-300 ${industryExpanded ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {industryExpanded && (
            <motion.div
              key="industry-detail"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="mt-8 pt-8 border-t border-white/[0.06] space-y-5 text-sm sm:text-[15px] text-[#9B96A8] leading-relaxed">
                <p>
                  Nollywood produces one of the largest film volumes in the
                  world, but almost none of it runs through a studio system with
                  standardized contracts. Individual producers carry the
                  financial risk themselves, so pay is negotiated case by case,
                  entry-level roles can go for a few hundred thousand naira,
                  while only established names are able to push fees into the
                  millions.
                </p>
                <p>
                  Industry guilds exist, but they have little practical power to
                  enforce a minimum rate or standard contract terms, so a newer
                  actor walks into most negotiations with almost no leverage.
                  And once a project is paid for, that's typically the end of
                  the actor's financial stake in it, the film can go on to sell
                  out cinemas or run for years on a streaming platform, and the
                  person on screen sees none of it.
                </p>
                <p>
                  Rukolix Studios' actors management model is built to close
                  that specific gap. A signed actor keeps an ongoing stake in
                  what their work earns on Rukolix instead of walking away after
                  one paycheck, gets pulled into the sponsorship and brand
                  conversations we broker on their behalf, and has terms in
                  writing from day one, none of which requires you to already be
                  a household name.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
