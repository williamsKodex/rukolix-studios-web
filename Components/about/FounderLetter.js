// "use client";

// import { motion } from "framer-motion";
// import Image from "next/image";
// import { Caveat } from "next/font/google";

// const signatureFont = Caveat({
//   weight: "700",
//   subsets: ["latin"],
//   variable: "--font-signature",
// });
// // const signatureFont = Caveat({ subsets: ["latin"], weight: "600" });

// function FadeUp({ children, delay = 0, className = "" }) {
//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 24 }}
//       whileInView={{ opacity: 1, y: 0 }}
//       viewport={{ once: true, amount: 0.3 }}
//       transition={{ duration: 0.6, delay }}
//       className={className}
//     >
//       {children}
//     </motion.div>
//   );
// }

// export default function FounderLetter({ FOUNDER_IMAGE }) {
//   return (
//     <section className="w-full bg-[#000000] px-6 py-20 sm:px-10 md:py-28">
//       <div className="mx-auto flex max-w-5xl flex-col gap-10 md:flex-row md:items-center md:gap-14">
//         <FadeUp className="mx-auto w-48 shrink-0 sm:w-56 md:mx-0">
//           <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[24px] bg-gradient-to-br from-[#2E6FFF] via-[#8FB2FF] to-[#001F54] p-[3px]">
//             <div className="relative h-full w-full overflow-hidden rounded-[21px] bg-neutral-900">
//               <Image
//                 src={FOUNDER_IMAGE.src}
//                 alt={FOUNDER_IMAGE.alt}
//                 fill
//                 sizes="224px"
//                 className="object-cover"
//               />
//             </div>
//           </div>
//         </FadeUp>

//         <FadeUp delay={0.1}>
//           <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#8FB2FF]">
//             A Note From Our Founder
//           </p>
//           <blockquote className="mt-4 text-xl leading-relaxed text-white sm:text-2xl">
//             &ldquo;I started Rukolix because I kept leaving fan events feeling
//             like I'd rented an experience instead of belonging to one. We built
//             this studio to close that gap — for the fans who deserve more than a
//             photo op, and for the partners who deserve more than a one-off
//             campaign. Every stat on this page is a result of that bet paying
//             off, and we're just getting started.&rdquo;
//           </blockquote>
//           <p
//             className={`mt-6 text-3xl text-[#8FB2FF] ${signatureFont.className}`}
//           >
//             Amara Chen
//           </p>
//           <p className="text-sm text-slate-400">
//             Founder &amp; CEO, Rukolix Studios
//           </p>
//         </FadeUp>
//       </div>
//     </section>
//   );
// }

"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Caveat } from "next/font/google";
import { X } from "lucide-react";

const signatureFont = Caveat({
  weight: "700",
  subsets: ["latin"],
  variable: "--font-signature",
});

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

/* -------------------------------------------------------------------------
   ABOUT RUKOLIX MODAL
------------------------------------------------------------------------- */

function AboutRukolixModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-rukolix-heading"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#0b0b0c] shadow-2xl sm:rounded-3xl"
          >
            {/* Accent glow */}
            <div
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[140%] -translate-x-1/2 opacity-30 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(143,240,192,0.5), transparent 60%)",
              }}
              aria-hidden="true"
            />

            {/* Header */}
            <div className="relative flex items-start justify-between border-b border-white/10 px-6 py-5 sm:px-10 sm:py-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8ff0c0]">
                  What is Rukolix?
                </p>
                <h2
                  id="about-rukolix-heading"
                  className="mt-2 text-2xl font-black leading-tight text-white sm:text-3xl"
                >
                  The Future of African Entertainment Streaming
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="ml-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="relative overflow-y-auto px-6 py-6 sm:px-10 sm:py-8">
              <div className="space-y-5 text-sm leading-relaxed text-neutral-300 sm:text-base">
                <p>
                  Rukolix is a next-generation streaming platform built to bring
                  filmmakers, producers, distributors, creators, and viewers
                  together in one connected entertainment ecosystem.
                </p>
                <p>
                  It goes beyond simple video-on-demand. Rukolix gives content
                  owners the tools to release their work, reach new audiences,
                  and build lasting revenue, while giving viewers a streaming
                  experience that feels alive and interactive rather than
                  one-directional.
                </p>
                <p>
                  Premium entertainment meets real community on the platform
                  through features like Watch Parties, Creator &amp; Fan Clubs,
                  and a smart AI Assistant that surfaces content based on what
                  each viewer actually enjoys.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-[#8ff0c0]">
                    Our Mission
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                    To champion African storytellers with a world-class
                    streaming platform that puts quality entertainment within
                    reach of audiences everywhere, while opening up real,
                    sustainable income for creators.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-[#8ff0c0]">
                    Our Vision
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                    To grow into Africa's leading digital entertainment
                    ecosystem — a place where filmmakers, creators,
                    distributors, and audiences connect, engage, and rise
                    together.
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-sm font-bold uppercase tracking-wide text-white">
                  What Makes Rukolix Different
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300 sm:text-base">
                  Most streaming services stop at delivering video. Rukolix goes
                  further, blending streaming with community engagement and
                  creator empowerment to make entertainment feel participatory,
                  not passive. The platform includes:
                </p>
                <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-sm text-neutral-300 sm:grid-cols-2 sm:text-base">
                  {[
                    "High-quality movie and series streaming",
                    "Watch Parties for shared viewing experiences",
                    "Clubs where fans and creators build communities",
                    "AI-powered content recommendations and assistance",
                    "Secure digital content distribution",
                    "Professional content management for rights holders",
                    "Scalable monetization opportunities for partners",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8ff0c0]"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <h3 className="text-sm font-bold uppercase tracking-wide text-white">
                  Built for Industry Professionals
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300 sm:text-base">
                  Rukolix is built to serve the people making African
                  entertainment happen, including:
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    "Movie Producers",
                    "Film Distributors",
                    "Movie Marketers",
                    "Independent Filmmakers",
                    "Production Studios",
                    "TV Content Owners",
                    "Documentary Producers",
                    "Short Film Creators",
                    "Local Content Creators",
                  ].map((role) => (
                    <span
                      key={role}
                      className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-neutral-200 sm:text-sm"
                    >
                      {role}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:text-base">
                  Partnering with Rukolix gives content owners a platform
                  focused on real visibility, genuine audience engagement, and
                  long-term value for the work they've created.
                </p>
              </div>

              <p className="mt-8 border-t border-white/10 pt-6 text-sm font-medium leading-relaxed text-white sm:text-base">
                Rukolix isn't just a streaming app — it's an ecosystem built for
                the future of African entertainment.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function FounderLetter({ FOUNDER_IMAGE }) {
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <section className="w-full bg-black px-6 py-16 md:px-16 lg:py-40">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Left: copy */}
        <div>
          <h2 className="m-0 font-sans text-3xl font-black uppercase leading-tight tracking-wide text-[#8ff0c0] sm:text-4xl md:text-5xl">
            The "WHY?" Question
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-200 md:text-lg">
            Rukolix Studios is the entertainment studio that gave birth to
            Rukolix — a next-generation streaming platform connecting
            filmmakers, producers, distributors, creators, and audiences in one
            entertainment ecosystem. It's built to do more than deliver video:
            Rukolix helps content owners distribute their work, grow their
            audience, and earn sustainably, while giving viewers a richer, more
            interactive way to watch.{" "}
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="font-semibold text-[#8ff0c0] underline underline-offset-2 transition-colors hover:text-white"
            >
              Learn more
            </button>
          </p>

          <p
            className={`mt-6 text-3xl text-[#8FB2FF] ${signatureFont.className}`}
          >
            Emmanuel Williams
          </p>
          <p className="text-sm text-slate-400">Founder &amp; CEO, Rukolix</p>
        </div>

        {/* Right: framed image */}
        <div className="w-full">
          <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-red-600 p-1.5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.3rem] bg-black md:aspect-[16/11]">
              {FOUNDER_IMAGE ? (
                <Image
                  src={FOUNDER_IMAGE.src}
                  alt={FOUNDER_IMAGE.alt}
                  fill
                  className="object-cover"
                />
              ) : (
                <PlaceholderVenueScene />
              )}
            </div>
          </div>
        </div>
      </div>

      <AboutRukolixModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </section>
  );
}

/* Original illustrated stand-in scene: a neon-lit venue crowd, evoking the
   same mood as the source photo without reproducing any real people or
   licensed signage. */
function PlaceholderVenueScene() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050912]">
      {/* Ambient neon backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 30% 20%, rgba(255,90,140,0.35), transparent 45%), radial-gradient(circle at 75% 15%, rgba(70,160,255,0.35), transparent 50%), linear-gradient(180deg, #0a0e1a 0%, #050810 60%, #02040a 100%)",
        }}
      />

      {/* Generic glowing sign shape (no text/logo) */}
      <div
        className="absolute left-1/2 top-[14%] h-16 w-40 -translate-x-1/2 rounded-md border-2 border-cyan-300/70 sm:h-20 sm:w-56"
        style={{
          background:
            "linear-gradient(180deg, rgba(56,189,248,0.25), rgba(56,189,248,0.05))",
          boxShadow: "0 0 30px rgba(56,189,248,0.45)",
        }}
      />

      {/* Floor */}
      <div
        className="absolute inset-x-0 bottom-0 h-[45%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(20,30,55,0.2) 0%, rgba(10,16,30,0.9) 100%)",
        }}
      />

      {/* Silhouette crowd */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[55%] w-full"
        viewBox="0 0 400 160"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {Array.from({ length: 14 }).map((_, i) => {
          const x = 10 + i * 28 + (i % 3) * 4;
          const h = 70 + ((i * 13) % 40);
          const w = 18 + (i % 4) * 3;
          const hue =
            i % 3 === 0 ? "#3b3552" : i % 3 === 1 ? "#2c3550" : "#402f4a";
          return (
            <g key={i}>
              <rect
                x={x}
                y={160 - h}
                width={w}
                height={h}
                rx={w / 2}
                fill={hue}
                opacity={0.85}
              />
              <circle
                cx={x + w / 2}
                cy={160 - h - 8}
                r={9}
                fill={hue}
                opacity={0.9}
              />
            </g>
          );
        })}
      </svg>

      {/* Soft light beams */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "repeating-linear-gradient(100deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 40px)",
        }}
      />
    </div>
  );
}
