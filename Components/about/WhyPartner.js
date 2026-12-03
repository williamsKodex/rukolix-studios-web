"use client";

import Image from "next/image";

/**
 * WhyPartner
 * "Inclusion at Rukolix Studios" section, built with Tailwind CSS.
 *
 * Note: the chopper bike photo in the original screenshot is a stock/
 * licensed photograph. Rather than reproducing that exact image, this
 * uses an original SVG illustration of a red chopper-style bike with the
 * same silhouette and mood. Pass your own licensed photo via the
 * `bikeImage` prop (expects { src, alt }) if you have one.
 */
export default function WhyPartner({ bikeImage }) {
  return (
    <section className="w-full bg-[#4a0a10] px-6 py-16 mt-16 md:px-16">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 md:flex-row md:items-center md:gap-16">
        {/* Left: copy */}
        {/* Left: copy */}
        <div className="max-w-3xl">
          <h2 className="m-0 font-sans text-4xl font-black uppercase leading-tight tracking-wide text-[#f5e08a] md:text-5xl">
            Inclusion at Rukolix Studios
          </h2>

          <div className="mt-6">
            <h3 className="text-lg font-bold text-white md:text-xl">
              Stories That Reflect Our World
            </h3>
            <p className="mt-2 text-base leading-relaxed text-neutral-200 md:text-lg">
              Storytelling is at the heart of everything Rukolix does, and so is
              the bond between viewers and the actors, creators, and
              storytellers who bring those stories to life. Rukolix Studios is
              built to close that distance — giving fans a closer connection to
              the faces and voices behind their favorite films and series, not
              just the content itself. To make that possible, we need a team
              that reflects the world our audience comes from. That's why we
              work to bring in and hold onto great people from every background
              and skill set, coming together as one Dream Team.
            </p>
          </div>
        </div>

        {/* Right: bike image */}
        <div className="flex w-full shrink-0 justify-center md:w-[320px] md:justify-end">
          <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-red-600 p-1.5">
            <div className="relative h-[260px] w-[320px] overflow-hidden rounded-[1.3rem] bg-black md:h-[320px] md:w-[360px]">
              {bikeImage ? (
                <Image
                  src={bikeImage.src}
                  alt={bikeImage.alt}
                  fill
                  sizes="(min-width: 768px) 360px, 320px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-6">
                  <ChopperBike />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Original SVG illustration of a red chopper-style bicycle, evoking the
   same silhouette as the source photo without reproducing it. */
function ChopperBike() {
  return (
    <svg
      viewBox="0 0 320 220"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Chopper bicycle illustration"
    >
      <defs>
        <linearGradient id="frameGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff4433" />
          <stop offset="100%" stopColor="#a3160e" />
        </linearGradient>
      </defs>

      {/* Wheels */}
      <circle
        cx="70"
        cy="165"
        r="42"
        fill="none"
        stroke="#1a1a1a"
        strokeWidth="6"
      />
      <circle
        cx="70"
        cy="165"
        r="30"
        fill="none"
        stroke="#3a3a3a"
        strokeWidth="2"
      />
      <circle
        cx="250"
        cy="165"
        r="42"
        fill="none"
        stroke="#1a1a1a"
        strokeWidth="6"
      />
      <circle
        cx="250"
        cy="165"
        r="30"
        fill="none"
        stroke="#3a3a3a"
        strokeWidth="2"
      />

      {/* Spokes */}
      {Array.from({ length: 10 }).map((_, i) => {
        const angle = (i * Math.PI) / 5;
        const x1 = 70 + Math.cos(angle) * 8;
        const y1 = 165 + Math.sin(angle) * 8;
        const x2 = 70 + Math.cos(angle) * 40;
        const y2 = 165 + Math.sin(angle) * 40;
        return (
          <line
            key={`sL-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#555"
            strokeWidth="1"
          />
        );
      })}
      {Array.from({ length: 10 }).map((_, i) => {
        const angle = (i * Math.PI) / 5;
        const x1 = 250 + Math.cos(angle) * 8;
        const y1 = 165 + Math.sin(angle) * 8;
        const x2 = 250 + Math.cos(angle) * 40;
        const y2 = 165 + Math.sin(angle) * 40;
        return (
          <line
            key={`sR-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#555"
            strokeWidth="1"
          />
        );
      })}

      {/* Frame */}
      <path
        d="M70 165 L150 90 L210 90 L250 165"
        fill="none"
        stroke="url(#frameGrad)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M150 90 L120 165"
        fill="none"
        stroke="url(#frameGrad)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M210 90 L230 60"
        fill="none"
        stroke="url(#frameGrad)"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Banana seat */}
      <rect x="118" y="80" width="34" height="16" rx="6" fill="#1a1a1a" />
      <path
        d="M135 80 L135 40"
        fill="none"
        stroke="#8a8a8a"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M124 45 L146 45"
        fill="none"
        stroke="#8a8a8a"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Handlebars (high-rise ape hangers) */}
      <path
        d="M230 60 C 225 30, 245 10, 260 8"
        fill="none"
        stroke="#8a8a8a"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M230 60 C 240 45, 260 40, 268 45"
        fill="none"
        stroke="#8a8a8a"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Chain guard label */}
      <path d="M150 130 L195 130 L188 150 L155 150 Z" fill="#c92a1e" />
      <text
        x="172"
        y="143"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontWeight="900"
        fontSize="8"
        fill="#ffb020"
        letterSpacing="0.5"
      >
        CHOPPER
      </text>

      {/* Pedal crank */}
      <circle
        cx="155"
        cy="165"
        r="10"
        fill="none"
        stroke="#2a2a2a"
        strokeWidth="3"
      />
      <line
        x1="145"
        y1="172"
        x2="130"
        y2="182"
        stroke="#2a2a2a"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
