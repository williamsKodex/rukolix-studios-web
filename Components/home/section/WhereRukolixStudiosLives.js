import Image from "next/image";
import Link from "next/link";

// Swap these for your real image assets/URLs.
const IMAGES = [
  {
    src: "/staff3.jpg",
    alt: "Staff member working on a film set",
  },
  {
    src: "/staff2.jpg",
    alt: "Modern office space at Rukolix Studios",
  },
];

function StackedImageCard({ src, alt }) {
  return (
    <div className="relative aspect-[16/9] w-full rounded-[28px] bg-gradient-to-br from-[#ff5fa2] via-[#ff2f6e] to-[#c81e3a] p-[3px] shadow-lg shadow-black/40">
      <div className="relative h-full w-full overflow-hidden rounded-[25px] bg-neutral-900">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 768px) 45vw, 100vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}

export default function WhereRukolixStudiosLives() {
  return (
    <section className="w-full bg-[#3d0712] px-6 py-14 sm:px-10 md:bg-black md:py-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-stretch md:gap-8">
        {/* Info panel — first in DOM so it's on top on mobile;
            order-2 puts it back on the right on desktop, matching the screenshot */}
        <div className="order-1 flex flex-col justify-center rounded-[40px] bg-[#3d0712] px-8 py-10 sm:px-12 sm:py-14 md:order-2 md:w-1/2">
          <h2 className="font-display text-4xl uppercase leading-[0.95] tracking-tight text-[#ff5fa2] sm:text-5xl">
            Rukolix Just Got Smarter
          </h2>

          <div className="mt-6 space-y-4 text-base leading-relaxed text-white/90 sm:text-lg">
            <p>
              At <strong>Rukolix Studios</strong>, our mission is to connect
              audiences through innovative experiences.
            </p>

            <p>
              With the right technology and innovative tools, your favorite
              stories become more than something you watch they become
              experiences you can share. Watching with family is effortless with
              synchronized viewing, while RUKI, your AI assistant, helps you
              discover the perfect movie or series whenever you're not sure what
              to watch. Stay even closer to the stories you love by joining or
              creating fan clubs where you can discuss, analyze, and celebrate
              your favorite movies and TV series with people who share your
              passion.
            </p>
          </div>

          {/* <Link
            href={"#"}
            className="mt-8 w-fit rounded-full bg-white px-7 py-3.5 text-sm font-bold text-black transition-transform hover:scale-[1.03] active:scale-[0.98] sm:text-base"
          >
            See How It Works
          </Link> */}
        </div>

        {/* Image column — order-2 puts it below the info panel on mobile;
            order-1 puts it back on the left on desktop, matching the screenshot */}
        <div className="order-2 flex flex-col gap-4 md:order-1 md:w-1/2 md:gap-6">
          <StackedImageCard {...IMAGES[0]} />
          <StackedImageCard {...IMAGES[1]} />
        </div>
      </div>
    </section>
  );
}
