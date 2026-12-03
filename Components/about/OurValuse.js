// "use client";
// import { motion } from "framer-motion";
// import {
//   Compass,
//   Telescope,
//   Sparkles,
//   Users,
//   Globe2,
//   Heart,
//   Rocket,
//   ShieldCheck,
//   TrendingUp,
//   Repeat,
//   Layers,
//   Handshake,
// } from "lucide-react";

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
// export default function Values() {
//   const VALUES = [
//     {
//       icon: Heart,
//       title: "Fandom First",
//       description:
//         "Every decision starts with the same question: does this make the experience better for fans?",
//     },
//     {
//       icon: Sparkles,
//       title: "Craft Over Shortcuts",
//       description:
//         "We'd rather ship something excellent a little later than something average on time.",
//     },
//     {
//       icon: Users,
//       title: "Community, Not Just Content",
//       description:
//         "Stories are better shared. We build spaces — physical and digital — where fans find each other.",
//     },
//     {
//       icon: Rocket,
//       title: "Bias Toward Bold",
//       description:
//         "Safe ideas don't stick with anyone. We take creative swings and learn fast when they miss.",
//     },
//     {
//       icon: Globe2,
//       title: "Built for Everyone",
//       description:
//         "From first-time viewers to lifelong super-fans, our experiences meet people where they are.",
//     },
//     {
//       icon: ShieldCheck,
//       title: "Trust by Default",
//       description:
//         "Clear content ratings, honest communication, and respect for every audience we serve.",
//     },
//   ];

//   return (
//     <section className="w-full bg-[#0a0e17] px-6 py-20 sm:px-10 md:py-28">
//       <div className="mx-auto max-w-6xl">
//         <FadeUp className="mx-auto max-w-2xl text-center">
//           <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#ff5fa2]">
//             What We Stand For
//           </p>
//           <h2 className="mt-3 font-display text-3xl uppercase leading-[0.95] tracking-tight text-white sm:text-5xl">
//             Our Values
//           </h2>
//         </FadeUp>

//         <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
//           {VALUES.map(({ icon: Icon, title, description }, index) => (
//             <FadeUp key={title} delay={index * 0.05}>
//               <div className="h-full rounded-2xl border border-white/5 bg-[#111826] p-6 transition-colors hover:border-[#2E6FFF]/40">
//                 <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#001F54] text-[#8FB2FF]">
//                   <Icon className="h-5 w-5" aria-hidden="true" />
//                 </span>
//                 <h3 className="mt-4 text-lg font-semibold text-white">
//                   {title}
//                 </h3>
//                 <p className="mt-2 text-sm leading-relaxed text-slate-400">
//                   {description}
//                 </p>
//               </div>
//             </FadeUp>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

"use client";

import Image from "next/image";

/**
 * TakingCareOfYourself
 * "Rukolix Rewards" section, built with Tailwind CSS.
 *
 * Note: the gold piggy bank photo in the original screenshot is a stock/
 * licensed 3D render. Rather than reproducing that exact image, this uses
 * an original SVG illustration of a gold glass piggy bank filled with
 * cash, hanging from strings, matching the same mood. Pass your own
 * licensed image via the `pigImage` prop (expects { src, alt }) if you
 * have one.
 */
export default function Values({ pigImage }) {
  return (
    <section className="w-full bg-black px-6 py-16 md:px-16">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 md:flex-row md:items-start md:gap-16">
        {/* Left: copy */}
        <div className="max-w-3xl">
          <h2 className="m-0 font-sans text-4xl font-black uppercase leading-tight tracking-wide text-[#ff4fc9] md:text-5xl">
            Rewards For What You Love
          </h2>

          <div className="mt-6">
            <h3 className="text-lg font-bold text-white md:text-xl">
              Subscribers Loyalty Program
            </h3>
            <p className="mt-2 text-base leading-relaxed text-neutral-200 md:text-lg">
              The more you watch, the more you earn back. Every hour spent on
              Rukolix builds toward real perks — early access to new releases,
              exclusive content, discounted subscription tiers, and rewards you
              can redeem across the platform. Loyalty shouldn't just mean
              recognition, it should mean value, so we designed a program that
              gives something back to the fans who show up the most.
            </p>
          </div>
        </div>

        {/* Right: piggy bank image */}
        <div className="flex w-full shrink-0 justify-center md:w-[280px] md:justify-end">
          <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-red-600 p-1.5">
            <div className="relative h-[260px] w-[260px] overflow-hidden rounded-[1.3rem] bg-black md:h-[300px] md:w-[280px]">
              {pigImage ? (
                <Image
                  src={pigImage.src}
                  alt={pigImage.alt}
                  fill
                  sizes="(min-width: 768px) 280px, 260px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-4">
                  <PiggyBank />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Original SVG illustration of a gold glass piggy bank filled with cash,
   suspended by strings, evoking the same mood as the source photo
   without reproducing it. */
function PiggyBank() {
  return (
    <svg
      viewBox="0 0 240 260"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Gold piggy bank illustration"
    >
      <defs>
        <radialGradient id="pigBody" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff2c2" />
          <stop offset="45%" stopColor="#e8b93f" />
          <stop offset="100%" stopColor="#a9781a" />
        </radialGradient>
        <linearGradient id="cashGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d7b25a" />
          <stop offset="100%" stopColor="#8a6217" />
        </linearGradient>
      </defs>

      {/* Suspension strings */}
      {[60, 85, 110, 135, 160, 180].map((x, i) => (
        <line
          key={i}
          x1={x}
          y1="0"
          x2={110 + (x - 120) * 0.3}
          y2="55"
          stroke="#8a6a2a"
          strokeWidth="1.5"
        />
      ))}

      {/* Body */}
      <ellipse cx="120" cy="150" rx="78" ry="70" fill="url(#pigBody)" />

      {/* Snout */}
      <ellipse cx="72" cy="160" rx="22" ry="18" fill="#c99a2f" opacity="0.9" />
      <ellipse cx="65" cy="155" rx="5" ry="6" fill="#5a3f10" />
      <ellipse cx="80" cy="155" rx="5" ry="6" fill="#5a3f10" />

      {/* Ears */}
      <path d="M85 90 L70 60 L100 85 Z" fill="#e8b93f" />
      <path d="M140 88 L150 58 L165 85 Z" fill="#e8b93f" />

      {/* Legs */}
      <rect x="65" y="205" width="14" height="30" rx="4" fill="#c99a2f" />
      <rect x="160" y="205" width="14" height="30" rx="4" fill="#c99a2f" />
      <rect x="90" y="210" width="12" height="25" rx="4" fill="#b98d28" />
      <rect x="140" y="210" width="12" height="25" rx="4" fill="#b98d28" />

      {/* Cash inside (visible through translucent glass belly) */}
      <g opacity="0.9">
        {[
          [95, 170, 30, 12, -10],
          [125, 185, 34, 12, 8],
          [105, 195, 28, 11, -6],
          [140, 165, 26, 11, 15],
          [115, 155, 30, 11, -3],
        ].map(([x, y, w, h, rot], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width={w}
            height={h}
            rx="2"
            fill="url(#cashGrad)"
            stroke="#5a3f10"
            strokeWidth="1"
            transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}
          />
        ))}
      </g>

      {/* Glass highlight */}
      <ellipse cx="95" cy="115" rx="26" ry="16" fill="#ffffff" opacity="0.25" />

      {/* Coin slot */}
      <rect x="112" y="98" width="18" height="5" rx="2" fill="#6a4a12" />

      {/* Tail */}
      <path
        d="M195 140 C 210 135, 210 155, 200 158"
        fill="none"
        stroke="#c99a2f"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
