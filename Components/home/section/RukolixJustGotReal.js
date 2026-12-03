"use client";

import Image from "next/image";
import Link from "next/link";

const IMAGES = [
  {
    src: "/staff1.jpg",
    alt: "staff member working on a film set",
  },
  {
    src: "/office.jpg",
    alt: "Modern office space at Rukolix Studios",
  },
];

function ImageCard({ src, alt }) {
  return (
    <div className="relative aspect-[4/5] w-full rounded-[28px] bg-gradient-to-br from-[#ff5fa2] via-[#ff2f6e] to-[#c81e3a] p-[3px] shadow-lg shadow-black/40">
      <div className="relative h-full w-full overflow-hidden rounded-[25px] bg-neutral-900">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 768px) 260px, 45vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}

export default function RukolixJustGotReal() {
  return (
    <section className="w-full bg-black px-6 py-16 sm:px-10 md:py-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-center md:justify-between md:gap-14">
        {/* Text column */}
        <div className="md:max-w-md md:flex-1">
          <h2 className="font-display text-4xl uppercase leading-[0.95] tracking-tight text-[#A6F4C5] sm:text-5xl">
            Where Stories Comes to Life
          </h2>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/90 sm:text-lg">
            Rukolix Studios is where bold ideas become unforgettable
            experiences. From original films and series to cutting-edge digital
            innovation, we empower creators to tell stories that inspire
            audiences across Africa and around the world. Join us as we shape
            the future of entertainment.
          </p>

          <Link
            href="https://rukolix.net"
            className="mt-8 cursor-pointer rounded-full bg-[#2a2a2a] px-7 py-3.5 text-sm font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98] sm:text-base"
          >
            Learn More
          </Link>
        </div>
        {/* Image cards — always side by side. Fixed width + shrink-0 on
            desktop gives the grid a definite size, so its w-full children
            don't collapse to 0 inside the flex row. */}
        <div className="grid w-full grid-cols-2 gap-4 sm:gap-5 md:w-[480px] md:shrink-0 md:gap-6">
          {IMAGES.map((img) => (
            <ImageCard key={img.src} {...img} />
          ))}
        </div>
      </div>
    </section>
  );
}
