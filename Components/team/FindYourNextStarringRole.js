"use client";

import Image from "next/image";

/**
 * FindYourNextStarringRole
 * "Find Your Next Starring Role" section, built with Tailwind CSS.
 *
 * Note: the original screenshot's photo shows a real, identifiable person
 * alongside a mannequin both wearing replica "Squid Game" tracksuits
 * (licensed costume IP with the numbered patches), so it has intentionally
 * NOT been reproduced here. In its place is an original illustrated retail
 * scene (mannequins on a rack, neon signage, no numbers/logos, no real
 * faces) with a similar moody red-lit store mood. Pass your own licensed
 * photo via the `image` prop (expects { src, alt }) if you have one.
 */
export default function FindYourNextStarringRole({ image }) {
  return (
    <section className="w-full bg-[#4a0a10] px-6 py-16 md:px-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Left: framed image */}
        <div className="w-full">
          <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-red-600 p-1.5">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.3rem] bg-black">
              {image ? (
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <PlaceholderRetailScene />
              )}
            </div>
          </div>
        </div>

        {/* Right: copy */}
        <div>
          <h2 className="m-0 font-sans text-4xl font-black uppercase leading-tight tracking-wide text-[#ff6fd8] md:text-5xl">
            Find Where Your Magic Works Well
          </h2>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-200 md:text-lg">
            It&apos;s a great time to be part Rukolix Studios as we continue to
            redefine african entertainment globally.
          </p>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-200 md:text-lg">
            At Rukolix Studios, we&apos;re changing the way africans engage,
            connect and experiences entertainment, and it all starts with our
            incredible team. We have positions across crew, sales, programming
            and management. We offer both fixed and shift-based opportunities to
            align with your schedule and goals. Join us in a dynamic studio
            where technology, creativity, and passion for africa story drive
            everything we do.
          </p>
        </div>
      </div>
    </section>
  );
}

/* Original illustrated stand-in scene: a neon-lit retail rack with
   mannequins, evoking the same store mood as the source photo without
   reproducing any licensed costumes, numbers, or real people. */
function PlaceholderRetailScene() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#150408]">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 25% 20%, rgba(255,60,90,0.35), transparent 50%), radial-gradient(circle at 75% 60%, rgba(255,120,60,0.2), transparent 55%), linear-gradient(180deg, #1c0509 0%, #0d0306 70%, #060203 100%)",
        }}
      />

      {/* Neon rack frame lines */}
      <div
        className="absolute left-[6%] top-[8%] h-[2px] w-[55%] bg-red-400/70"
        style={{ boxShadow: "0 0 10px rgba(255,80,80,0.6)" }}
      />
      <div
        className="absolute left-[6%] top-[8%] h-[70%] w-[2px] bg-red-400/60"
        style={{ boxShadow: "0 0 10px rgba(255,80,80,0.6)" }}
      />
      <div
        className="absolute left-[61%] top-[8%] h-[70%] w-[2px] bg-red-400/60"
        style={{ boxShadow: "0 0 10px rgba(255,80,80,0.6)" }}
      />

      {/* Mannequin silhouettes on a rack */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        {/* hanging bar */}
        <line x1="40" y1="40" x2="260" y2="40" stroke="#888" strokeWidth="2" />

        {/* mannequin 1 */}
        <g>
          <ellipse cx="110" cy="55" rx="14" ry="16" fill="#e7d7cf" />
          <path d="M85 70 L135 70 L140 165 L80 165 Z" fill="#3f6a5a" />
          <line
            x1="110"
            y1="40"
            x2="110"
            y2="55"
            stroke="#888"
            strokeWidth="2"
          />
        </g>

        {/* mannequin 2 */}
        <g>
          <ellipse cx="190" cy="52" rx="15" ry="17" fill="#c98a6b" />
          <path d="M162 68 L222 68 L228 168 L156 168 Z" fill="#4a7d68" />
          <line
            x1="190"
            y1="40"
            x2="190"
            y2="52"
            stroke="#888"
            strokeWidth="2"
          />
        </g>

        {/* clothing rack items on left */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={40 + i * 8}
            y={42}
            width="6"
            height="55"
            fill="#2a2a2a"
            opacity={0.7}
          />
        ))}
      </svg>

      {/* Signage glow */}
      <div
        className="absolute left-[8%] top-[30%] h-10 w-24 rounded-sm border border-pink-300/50"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,90,150,0.3), rgba(255,90,150,0.05))",
          boxShadow: "0 0 18px rgba(255,90,150,0.4)",
        }}
      />

      {/* Warm floor glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-[25%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(80,20,20,0.1) 0%, rgba(10,5,5,0.85) 100%)",
        }}
      />
    </div>
  );
}
