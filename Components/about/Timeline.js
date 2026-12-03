"use client";

import Image from "next/image";

/**
 * Timeline
 * "Mystery Games" section, built with Tailwind CSS.
 *
 * Mobile order: on small screens the heading/copy now appears first and
 * the treasure chest image card second (order-1 / order-2). On md+
 * screens it reverts to the original image-left, text-right layout via
 * md:order-none.
 */
export default function Timeline({ chestImage }) {
  return (
    <section className="w-full bg-[#3a0508] px-6 py-16 md:px-16">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 md:flex-row md:items-start md:gap-16">
        {/* Left: treasure chest image */}
        <div className="order-2 flex w-full shrink-0 justify-center md:order-none md:w-[220px] md:justify-start">
          <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-red-600 p-1.5">
            <div className="relative h-[200px] w-[200px] overflow-hidden rounded-[1.3rem] bg-black md:h-[220px] md:w-[220px]">
              {chestImage ? (
                <Image
                  src={chestImage.src}
                  alt={chestImage.alt}
                  fill
                  sizes="(min-width: 768px) 220px, 200px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-4">
                  <TreasureChest />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: copy */}
        <div className="order-1 max-w-3xl md:order-none">
          <h2 className="m-0 font-sans text-4xl font-black uppercase leading-tight tracking-wide text-[#f5e08a] md:text-5xl">
            Ready for adventures?
          </h2>

          <div className="mt-6">
            <h3 className="text-lg font-bold text-white md:text-xl">
              Keep Playing After You've Watched
            </h3>
            <p className="mt-2 text-base leading-relaxed text-neutral-200 md:text-lg">
              The story doesn't have to end when the credits roll. We're
              building companion games and interactive challenges based on the
              movies and series you love — puzzles pulled from a mystery plot,
              trivia to test how closely you were watching, and quests that let
              you step back into a world right after you've finished the finale.
            </p>
            <p className="mt-4 text-base leading-relaxed text-neutral-200 md:text-lg">
              It's a way to stay inside a story a little longer, unlock hidden
              details you might've missed, and turn your favorite show into
              something you can keep playing with, not just something you
              finished.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Original SVG illustration of a pink glass treasure chest wrapped in
   chains, evoking the same mood as the source photo without reproducing
   it. */
function TreasureChest() {
  return (
    <svg
      viewBox="0 0 220 200"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Treasure chest illustration"
    >
      <defs>
        <linearGradient id="chestBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff9ad6" />
          <stop offset="100%" stopColor="#e35fa8" />
        </linearGradient>
        <linearGradient id="chestBand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff5a3d" />
          <stop offset="100%" stopColor="#b8281a" />
        </linearGradient>
        <linearGradient id="chainGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c9432c" />
          <stop offset="100%" stopColor="#7a1e12" />
        </linearGradient>
      </defs>

      {/* Chest lid (curved top) */}
      <path
        d="M45 100 Q110 50 175 100 L175 115 Q110 75 45 115 Z"
        fill="url(#chestBody)"
      />

      {/* Chest body */}
      <rect
        x="45"
        y="105"
        width="130"
        height="65"
        rx="6"
        fill="url(#chestBody)"
        opacity="0.9"
      />

      {/* Metal bands */}
      <rect x="45" y="118" width="130" height="10" fill="url(#chestBand)" />
      <rect x="103" y="60" width="14" height="115" fill="url(#chestBand)" />

      {/* Lock plate */}
      <rect x="97" y="130" width="26" height="22" rx="3" fill="#8a1810" />
      <circle cx="110" cy="139" r="4" fill="#2a0806" />

      {/* Corner studs */}
      {[
        [52, 112],
        [168, 112],
        [52, 165],
        [168, 165],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="4" fill="#c9432c" />
      ))}

      {/* Chains wrapped diagonally */}
      {Array.from({ length: 7 }).map((_, i) => {
        const t = i / 6;
        const x = 40 + t * 140;
        const y = 95 + t * 90;
        return (
          <ellipse
            key={`c1-${i}`}
            cx={x}
            cy={y}
            rx="9"
            ry="6"
            fill="none"
            stroke="url(#chainGrad)"
            strokeWidth="3"
            transform={`rotate(35 ${x} ${y})`}
          />
        );
      })}
      {Array.from({ length: 7 }).map((_, i) => {
        const t = i / 6;
        const x = 180 - t * 140;
        const y = 95 + t * 90;
        return (
          <ellipse
            key={`c2-${i}`}
            cx={x}
            cy={y}
            rx="9"
            ry="6"
            fill="none"
            stroke="url(#chainGrad)"
            strokeWidth="3"
            transform={`rotate(-35 ${x} ${y})`}
          />
        );
      })}

      {/* Glass highlight */}
      <ellipse cx="75" cy="90" rx="20" ry="10" fill="#ffffff" opacity="0.3" />
    </svg>
  );
}
