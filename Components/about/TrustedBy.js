"use client";

import Image from "next/image";

/**
 * TrustedBy
 * "Our Next Plan For Fans" section, built with Tailwind CSS.
 *
 * Mobile order: on small screens the heading/copy now appears first and
 * the popcorn image card second (order-1 / order-2). On md+ screens it
 * reverts to the original image-left, text-right layout via md:order-none.
 */
export default function TrustedBy({ popcornImage }) {
  return (
    <section className="w-full bg-[#2a0a1e] mt-16 px-6 py-16 md:px-16">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 md:flex-row md:items-center md:gap-16">
        {/* Left: popcorn image */}
        <div className="order-2 flex w-full shrink-0 justify-center md:order-none md:w-[280px] md:justify-start">
          <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-red-600 p-1.5">
            <div className="relative h-[260px] w-[220px] overflow-hidden rounded-[1.3rem] bg-black md:h-[300px] md:w-[240px]">
              {popcornImage ? (
                <Image
                  src={popcornImage.src}
                  alt={popcornImage.alt}
                  fill
                  sizes="(min-width: 768px) 240px, 220px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-4">
                  <PopcornBox />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: copy */}
        <div className="order-1 max-w-3xl md:order-none">
          <h2 className="m-0 font-sans text-4xl font-black uppercase leading-tight tracking-wide text-[#8ff0c0] md:text-5xl">
            Our Next Plan For Fans
          </h2>

          <p className="mt-6 text-base leading-relaxed text-neutral-200 md:text-lg">
            Watching a favorite film or series is only half the experience — the
            other half is feeling close to the people who made it happen. Our
            next step for Rukolix is turning that feeling into something real,
            by giving actors, creators, and storytellers direct ways to reach
            the audiences who show up for their work.
          </p>

          <p className="mt-6 text-base leading-relaxed text-neutral-200 md:text-lg">
            From live Q&amp;As and behind-the-scenes moments to direct
            shout-outs and fan interactions, we're building the tools that let
            memorable faces become memorable relationships. Because the best
            fandoms aren't built around content alone — they're built around
            connection.
          </p>
        </div>
      </div>
    </section>
  );
}

/* Original SVG illustration of a pink striped popcorn box with popcorn
   spilling out, evoking the same mood as the source photo without
   reproducing it. */
function PopcornBox() {
  return (
    <svg
      viewBox="0 0 220 260"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Popcorn box illustration"
    >
      <defs>
        <linearGradient id="boxFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffb3d1" />
          <stop offset="100%" stopColor="#ff7fae" />
        </linearGradient>
        <linearGradient id="boxSide" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5a1230" />
          <stop offset="100%" stopColor="#3a0a1e" />
        </linearGradient>
        <radialGradient id="kernel" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffe9b0" />
          <stop offset="100%" stopColor="#d99a3f" />
        </radialGradient>
      </defs>

      {/* Popcorn kernels spilling up */}
      {[
        [70, 90, 12],
        [90, 60, 15],
        [115, 45, 13],
        [135, 65, 16],
        [150, 95, 12],
        [60, 120, 11],
        [105, 100, 14],
        [130, 100, 11],
        [80, 145, 10],
        [145, 130, 10],
        [100, 130, 10],
      ].map(([cx, cy, r], i) => (
        <g key={i} transform={`rotate(${(i * 37) % 360} ${cx} ${cy})`}>
          <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.8} fill="url(#kernel)" />
          <ellipse
            cx={cx - r * 0.3}
            cy={cy - r * 0.2}
            rx={r * 0.4}
            ry={r * 0.3}
            fill="#fff5da"
            opacity="0.7"
          />
        </g>
      ))}

      {/* Box side (angled) */}
      <path d="M60 160 L50 245 L100 258 L100 175 Z" fill="url(#boxSide)" />

      {/* Box front */}
      <path d="M100 175 L100 258 L165 240 L155 155 Z" fill="url(#boxFront)" />

      {/* Vertical stripes on front */}
      {[110, 122, 134, 146].map((x, i) => (
        <line
          key={i}
          x1={x}
          y1={165}
          x2={x + 8}
          y2={250}
          stroke="#c23e6e"
          strokeWidth="4"
          opacity="0.6"
        />
      ))}

      {/* Vertical stripes on side */}
      {[65, 75, 85].map((x, i) => (
        <line
          key={i}
          x1={x}
          y1={165}
          x2={x - 8}
          y2={250}
          stroke="#7a1f42"
          strokeWidth="4"
          opacity="0.5"
        />
      ))}

      {/* Box rim */}
      <path d="M60 160 L100 175 L155 155 L120 143 Z" fill="#ff9fc4" />
    </svg>
  );
}
