"use client";

import Image from "next/image";

export default function TeamsHero({ backgroundImage }) {
  return (
    <section className="relative h-screen min-h-[640px] w-full overflow-hidden bg-black font-sans">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        {backgroundImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <Image
            src={backgroundImage.src}
            alt=""
            className="h-full w-full object-cover"
            fill
          />
        ) : (
          <PlaceholderScene />
        )}
        <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-black via-black/60 to-transparent" />
      </div>

      {/* Headline */}
      <div className="absolute inset-x-5 bottom-[12%] z-10 text-center md:inset-x-12 md:bottom-[10%]">
        <h1 className="m-0 font-sans text-3xl font-black uppercase leading-[1.05] tracking-wide text-[#8ff0c0] sm:text-5xl md:text-6xl lg:text-[68px]">
          Join the Team That
          <br />
          Redefine Africa Story
        </h1>
      </div>
    </section>
  );
}

/* Original illustrated stand-in scene: a neon-lit retail/arcade corridor,
   evoking the same moody blue-magenta mood as the source photo without
   reproducing any licensed symbols, costumes, or real people. */
function PlaceholderScene() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#04030a]">
      {/* Ambient backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 20% 30%, rgba(180,60,255,0.25), transparent 45%), radial-gradient(circle at 80% 25%, rgba(60,140,255,0.3), transparent 50%), linear-gradient(180deg, #0a0a18 0%, #050512 55%, #020208 100%)",
        }}
      />

      {/* Neon vertical strips (storefront feel) */}
      {[8, 22, 78, 92].map((left, i) => (
        <div
          key={i}
          className="absolute top-0 h-full w-[3px] opacity-70"
          style={{
            left: `${left}%`,
            background:
              i % 2 === 0
                ? "linear-gradient(180deg, #ff3fd1, transparent)"
                : "linear-gradient(180deg, #3fd1ff, transparent)",
            boxShadow:
              i % 2 === 0
                ? "0 0 20px 3px rgba(255,63,209,0.5)"
                : "0 0 20px 3px rgba(63,209,255,0.5)",
          }}
        />
      ))}

      {/* Floating glass bowl shape */}
      <div
        className="absolute left-1/2 top-[22%] h-24 w-40 -translate-x-1/2 rounded-b-full border border-cyan-200/40 sm:h-32 sm:w-56"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,220,150,0.25), rgba(255,220,150,0.05))",
          boxShadow: "0 0 40px rgba(160,200,255,0.25)",
        }}
      />

      {/* Floor glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-[35%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(40,20,60,0.15) 0%, rgba(10,8,20,0.9) 100%)",
        }}
      />

      {/* Silhouette figures */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[60%] w-full"
        viewBox="0 0 400 200"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {[
          [110, 60, "#7a1f2f"],
          [280, 55, "#7a1f2f"],
        ].map(([cx, h, color], i) => (
          <g key={i}>
            <rect
              x={cx - 20}
              y={200 - h}
              width={40}
              height={h}
              rx={12}
              fill={color}
              opacity={0.85}
            />
            <circle
              cx={cx}
              cy={200 - h - 14}
              r={16}
              fill={color}
              opacity={0.9}
            />
          </g>
        ))}
      </svg>

      {/* Subtle light beams */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background:
            "repeating-linear-gradient(100deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 45px)",
        }}
      />
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" stroke="#111" strokeWidth="2" />
      <line
        x1="16.5"
        y1="16.5"
        x2="21"
        y2="21"
        stroke="#111"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
