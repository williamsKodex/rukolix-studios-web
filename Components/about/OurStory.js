// "use client";

// import { motion } from "framer-motion";
// import Image from "next/image";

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
// export default function OurStory({ STORY_IMAGE }) {
//   return (
//     <section className="w-full bg-black px-6 py-20 sm:px-10 md:py-28">
//       <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-center md:gap-16">
//         <FadeUp className="md:w-1/2">
//           <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#ff5fa2]">
//             Our Story
//           </p>
//           <h2 className="mt-3 font-display text-3xl uppercase leading-[0.95] tracking-tight text-white sm:text-5xl">
//             Started in a Warehouse. Built for the World.
//           </h2>
//           <div className="mt-6 space-y-4 text-base leading-relaxed text-white/80 sm:text-lg">
//             <p>
//               Rukolix began with a simple frustration: the best fan experiences
//               were either a five-minute convention booth or a feed you scrolled
//               past. We wanted something that lasted longer than a photo op and
//               felt as real as the stories that inspired it.
//             </p>
//             <p>
//               What started as a single pop-up experience has grown into a studio
//               that designs immersive spaces, builds a streaming app fans
//               actually use daily, and partners with the biggest names in
//               entertainment to bring their universes to life — on screen and
//               off.
//             </p>
//           </div>
//         </FadeUp>

//         <FadeUp delay={0.15} className="md:w-1/2">
//           <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[28px] bg-gradient-to-br from-[#ff5fa2] via-[#ff2f6e] to-[#c81e3a] p-[3px] shadow-lg shadow-black/40">
//             <div className="relative h-full w-full overflow-hidden rounded-[25px] bg-neutral-900">
//               <Image
//                 src={STORY_IMAGE.src}
//                 alt={STORY_IMAGE.alt}
//                 fill
//                 sizes="(min-width: 768px) 45vw, 100vw"
//                 className="object-cover"
//               />
//             </div>
//           </div>
//         </FadeUp>
//       </div>
//     </section>
//   );
// }

"use client";

import Image from "next/image";

/**
 * OurStory
 * "Rukolix Studios Culture" section, built with Tailwind CSS.
 *
 * Note: the arcade cabinet illustration in the original screenshot is a
 * custom rendered graphic asset. Rather than reproducing that exact image,
 * this uses an original SVG illustration of a pink arcade cabinet with the
 * same look and "GAME ON" screen text. Swap in your own asset via the
 * `STORY_IMAGE` prop if you have one.
 *
 * Mobile order: on small screens the heading/copy now appears first and
 * the image card second (order-1 / order-2). On md+ screens it reverts to
 * the original image-left, text-right layout via md:order-none.
 */
export default function OurStory({ STORY_IMAGE }) {
  return (
    <section className="w-full bg-black px-6 md:px-16 py-16 md:py-1">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 md:flex-row md:items-center md:gap-16">
        {/* Left: arcade cabinet graphic */}
        <div className="order-2 flex w-full shrink-0 justify-center md:order-none md:w-[340px] md:justify-start">
          <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-red-600 p-1.5">
            <div className="relative h-[380px] w-[280px] overflow-hidden rounded-[1.3rem] bg-black md:h-[440px] md:w-[320px]">
              {STORY_IMAGE ? (
                <Image
                  src={STORY_IMAGE.src}
                  alt={STORY_IMAGE.alt}
                  fill
                  sizes="(min-width: 768px) 320px, 280px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-6 md:p-8">
                  <ArcadeCabinet />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: copy */}
        <div className="order-1 max-w-3xl md:order-none">
          <h2 className="m-0 font-sans text-4xl font-black uppercase leading-tight tracking-wide text-[#ff3fb0] md:text-5xl">
            Rukolix Studios Culture
          </h2>

          <p className="mt-5 text-base leading-relaxed text-neutral-200 md:text-lg">
            Our culture is shaped by the{" "}
            <a
              href="#"
              className="text-[#ff3fb0] underline underline-offset-2 hover:text-[#ff6cc4]"
            >
              Rukolix Dream Team
            </a>
            , a group driven by craft and a shared belief in building a place
            where talented people can do their best work. We exist to pull fans
            closer to the stories they love, crafting immersive experiences that
            go beyond expectation and push entertainment to new heights.
          </p>
        </div>
      </div>
    </section>
  );
}

/* Original SVG illustration of a pink/red arcade cabinet with a "GAME ON"
   screen — not a reproduction of any copyrighted or licensed artwork. */
function ArcadeCabinet() {
  return (
    <svg
      width="260"
      height="400"
      viewBox="0 0 180 280"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Arcade cabinet illustration"
    >
      <defs>
        <linearGradient id="cabBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff2d78" />
          <stop offset="50%" stopColor="#d81f5a" />
          <stop offset="100%" stopColor="#7a0f32" />
        </linearGradient>
        <linearGradient id="cabFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff9ad6" />
          <stop offset="100%" stopColor="#ff5fb8" />
        </linearGradient>
        <linearGradient id="screenGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a0620" />
          <stop offset="100%" stopColor="#1a0210" />
        </linearGradient>
      </defs>

      {/* Marquee top */}
      <path d="M50 30 L130 30 L142 55 L38 55 Z" fill="url(#cabFace)" />
      <path d="M50 30 L38 55 L20 55 L36 26 Z" fill="url(#cabBody)" />
      <path d="M130 30 L142 55 L160 55 L144 26 Z" fill="url(#cabBody)" />

      {/* Cabinet body (angled 3D look) */}
      <path
        d="M38 55 L142 55 L150 260 L118 270 L118 235 L62 235 L62 270 L30 260 Z"
        fill="url(#cabFace)"
      />
      <path d="M20 55 L38 55 L30 260 L8 250 Z" fill="url(#cabBody)" />

      {/* Screen bezel */}
      <rect x="55" y="70" width="70" height="55" rx="4" fill="#2a0416" />
      <rect
        x="61"
        y="76"
        width="58"
        height="43"
        rx="2"
        fill="url(#screenGlow)"
      />
      <text
        x="90"
        y="100"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontWeight="900"
        fontSize="12"
        fill="#ff5fb8"
        letterSpacing="0.5"
      >
        RUKOLIX
      </text>
      <text
        x="90"
        y="111"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fontSize="5"
        fill="#ff9ad6"
        letterSpacing="1"
      >
        STUDIOS
      </text>

      {/* Control panel buttons */}
      <circle
        cx="72"
        cy="140"
        r="6"
        fill="#2a0416"
        stroke="#ff8fce"
        strokeWidth="1.5"
      />
      <circle
        cx="96"
        cy="138"
        r="6"
        fill="#2a0416"
        stroke="#ff8fce"
        strokeWidth="1.5"
      />

      {/* Coin door */}
      <rect x="62" y="195" width="46" height="22" rx="3" fill="#3a0620" />
      <circle cx="85" cy="206" r="4" fill="#ff5fb8" />

      {/* Joystick */}
      <line
        x1="55"
        y1="150"
        x2="48"
        y2="132"
        stroke="#2a0416"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="48" cy="130" r="5" fill="#ff5fb8" />
    </svg>
  );
}
