"use client";

import Image from "next/image";

/**
 * OurNextExperience
 * "Our Next Experience For Fans" section, built with Tailwind CSS.
 *
 * Note: the original screenshot's photo shows real, identifiable people
 * at a Netflix House event alongside Netflix's licensed "STRANGER THINGS"
 * signage — both real likenesses and copyrighted branded IP, so it has
 * intentionally NOT been reproduced here. In its place is an original
 * illustrated crowd/venue scene with the same neon nightlife mood (no
 * logos, no real faces). Pass your own licensed photo via the
 * `image` prop if you have the rights to use it.
 */
export default function OurNextExperience({ image }) {
  return (
    <section className="w-full bg-black px-6 py-16 md:px-16 lg:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Left: copy */}
        <div>
          <h2 className="m-0 font-sans text-3xl font-black uppercase leading-tight tracking-wide text-[#8ff0c0] sm:text-4xl md:text-5xl">
            Our Next Experience For Fans
          </h2>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-200 md:text-lg">
            Netflix House is a permanent entertainment venue where fans can
            interact with their favorite Netflix stories through immersive
            experiences and elevated hospitality. The first two locations will
            open at King of Prussia in Pennsylvania and Galleria in Dallas in
            2025, with a third location planned for Las Vegas in 2027. Netflix
            House is another step in Netflix&apos;s commitment to create
            immersive, in-person experiences for fans around the globe.
          </p>
        </div>

        {/* Right: framed image */}
        <div className="w-full">
          <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-red-600 p-1.5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.3rem] bg-black md:aspect-[16/11]">
              {image ? (
                <Image
                  src={image}
                  alt="Netflix House experience"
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
