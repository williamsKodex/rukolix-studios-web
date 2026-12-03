"use client";

import Image from "next/image";

/**
 * TeamCategoriesGrid
 * Two-card "Crew Members" / "Management" grid, built with Tailwind CSS.
 *
 * Note: both photos in the original screenshot show real, identifiable
 * people inside Netflix House's licensed game attractions (a "Red Light,
 * Green Light"-style corridor game and a branded battleship-style arcade
 * game), so neither has been reproduced here. In their place are original
 * illustrated scenes (silhouetted figures, generic neon signage, no
 * licensed game branding or real faces) with a similar arcade mood. Pass
 * your own licensed photos via the `crewImage` and `managementImage`
 * props (each expects { src, alt }) if you have them.
 */
export default function TeamCategoriesGrid({ crewImage, managementImage }) {
  const cards = [
    {
      label: "Crew Members",
      image: crewImage,
      Placeholder: CrewCorridorScene,
    },
    {
      label: "Management",
      image: managementImage,
      Placeholder: ManagementGameScene,
    },
  ];

  return (
    <section className="w-full bg-black px-6 py-16 md:px-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-8">
        {cards.map(({ label, image, Placeholder }) => (
          <div key={label}>
            <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-red-600 p-1.5">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[1.3rem] bg-black">
                {image ? (
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                ) : (
                  <Placeholder />
                )}
              </div>
            </div>
            <button
              className="mt-4 text-lg font-black uppercase tracking-wide text-[#8ff0c0]"
              onClick={() => setActiveMember(true)}
            >
              {label}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

/* Original illustrated stand-in scene: a neon corridor with silhouetted
   figures, evoking a game-show hallway mood without reproducing any
   licensed game branding or real people. */
function CrewCorridorScene() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050510]">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 15%, rgba(120,220,255,0.35), transparent 55%), linear-gradient(180deg, #06070f 0%, #030307 70%, #010102 100%)",
        }}
      />

      {/* Perspective corridor walls */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(20,25,40,0.9) 0%, transparent 18%, transparent 82%, rgba(20,25,40,0.9) 100%)",
        }}
      />

      {/* String lights */}
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="absolute top-[10%] h-2 w-2 rounded-full"
          style={{
            left: `${20 + i * 8}%`,
            background: ["#ff5fd1", "#5fd1ff", "#ffe15f", "#7bff8f"][i % 4],
            boxShadow: "0 0 8px currentColor",
          }}
        />
      ))}

      {/* Floor light strip */}
      <div
        className="absolute bottom-[6%] left-1/2 h-2 w-[55%] -translate-x-1/2 rounded"
        style={{
          background:
            "linear-gradient(90deg, #ff4fd8, #4fd8ff, #ffe94f, #7bff8f)",
          boxShadow: "0 0 20px rgba(255,150,255,0.5)",
        }}
      />

      {/* Silhouetted figures standing in a row */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[55%] w-full"
        viewBox="0 0 320 140"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        {[60, 110, 160, 210, 260].map((x, i) => (
          <g key={i}>
            <rect
              x={x - 10}
              y={60}
              width={20}
              height={70}
              rx={8}
              fill="#111318"
            />
            <circle cx={x} cy={50} r={11} fill="#111318" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/* Original illustrated stand-in scene: a generic interactive arcade
   screen with silhouetted players, evoking the same mood as the source
   photo without reproducing any licensed game UI or real people. */
function ManagementGameScene() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0a0410]">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 70% 20%, rgba(255,60,90,0.3), transparent 55%), linear-gradient(180deg, #150612 0%, #0a0308 70%, #050204 100%)",
        }}
      />

      {/* Big screen glow panel */}
      <div
        className="absolute right-[4%] top-[8%] h-[55%] w-[62%] rounded-md border border-cyan-300/40"
        style={{
          background:
            "linear-gradient(180deg, rgba(20,60,90,0.6), rgba(10,20,35,0.8))",
          boxShadow: "0 0 30px rgba(80,180,255,0.25)",
        }}
      />
      {/* Grid pattern on screen */}
      <svg
        className="absolute right-[6%] top-[11%] h-[46%] w-[54%]"
        viewBox="0 0 200 130"
        aria-hidden="true"
      >
        {Array.from({ length: 6 }).map((_, r) =>
          Array.from({ length: 8 }).map((_, c) => (
            <rect
              key={`${r}-${c}`}
              x={c * 24 + 4}
              y={r * 20 + 4}
              width={20}
              height={16}
              fill={(r + c) % 3 === 0 ? "#3fd1ff33" : "#ffffff10"}
              stroke="#3fd1ff55"
              strokeWidth="0.5"
            />
          )),
        )}
      </svg>

      {/* Silhouetted players with raised arms */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[65%] w-full"
        viewBox="0 0 320 150"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        {[40, 100, 160].map((x, i) => (
          <g key={i}>
            <rect
              x={x - 14}
              y={70}
              width={28}
              height={70}
              rx={10}
              fill="#0d0d12"
            />
            <circle cx={x} cy={58} r={13} fill="#0d0d12" />
            <line
              x1={x - 10}
              y1={80}
              x2={x - 28}
              y2={45}
              stroke="#0d0d12"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <line
              x1={x + 10}
              y1={80}
              x2={x + 26}
              y2={48}
              stroke="#0d0d12"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </g>
        ))}
      </svg>

      {/* Booth base */}
      <div
        className="absolute bottom-0 left-0 h-[20%] w-full"
        style={{
          background: "linear-gradient(90deg, #c92a4a, #7a1030)",
        }}
      />
    </div>
  );
}
