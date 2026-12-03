import Image from "next/image";
import Link from "next/link";

// Swap for the real image asset/URL.
const IMAGE = {
  src: "/chair1.jpg",
  alt: "Guests mingling at the Stranger Things immersive experience inside Netflix House",
};

export default function OurNextExperience() {
  return (
    <section className="w-full bg-black px-6 py-16 sm:px-10 md:py-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-center md:gap-14">
        {/* Text column — first in DOM so it's on top on mobile, and sits
            on the left on desktop, matching the screenshot */}
        <div className="md:w-3/5 md:flex-1">
          <h2 className="font-display text-4xl uppercase leading-[0.95] tracking-tight text-[#A6F4C5] sm:text-5xl">
            Our Curated Collection of Immersive Experiences
          </h2>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-white/90 sm:text-lg">
            Every great story deserves to be seen. Rukolix Studios develops and
            produces original films and series that captivate audiences,
            celebrate creativity, and showcase African storytelling. Together
            with visionary creators and partners, we're bringing the next
            generation of unforgettable stories to the screen.
          </p>

          <Link
            href="/production/catalogue"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#A6F4C5] px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#A6F4C5]/90"
          >
            Take a Look
          </Link>
        </div>

        {/* Image card — below the text on mobile, right side on desktop */}
        <div className="md:w-2/5">
          <div className="relative aspect-[4/3] w-full rounded-[28px] bg-gradient-to-br from-[#ff5fa2] via-[#ff2f6e] to-[#c81e3a] p-[3px] shadow-lg shadow-black/40 sm:aspect-[16/10]">
            <div className="relative h-full w-full overflow-hidden rounded-[25px] bg-neutral-900">
              <Image
                src={IMAGE.src}
                alt={IMAGE.alt}
                fill
                sizes="(min-width: 768px) 55vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
