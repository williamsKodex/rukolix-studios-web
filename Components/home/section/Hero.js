// import Image from "next/image";
// import Link from "next/link";

// const NAV_LINKS = [
//   { label: "About", href: "/about" },
//   { label: "Teams", href: "/teams" },
//   { label: "Locations", href: "/locations" },
// ];

// function SearchIcon({ size = 16 }) {
//   return (
//     <svg
//       width={size}
//       height={size}
//       viewBox="0 0 24 24"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="2.5"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       aria-hidden="true"
//     >
//       <circle cx="11" cy="11" r="7" />
//       <line x1="21" y1="21" x2="16.65" y2="16.65" />
//     </svg>
//   );
// }

// export default function Hero() {
//   return (
//     <section className="relative w-full bg-black">
//       {/* Image + fades + overlay content all live in this one positioning context,
//           so the text/buttons sit on top of the image the same way on every screen size */}
//       <div className="relative h-[75vh] sm:h-[75vh] md:h-[85vh] w-full overflow-hidden bg-black">
//         <Image
//           src="https://jobs.netflixhouse.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2FHomeHero.0wmi~l-odr80u.png&w=1920&q=75"
//           alt="Netflix House cast"
//           fill
//           priority
//           className="object-cover object-top"
//         />

//         {/* Top fade to black */}
//         <div className="absolute inset-x-0 top-0 h-32 sm:h-40 md:h-48 bg-gradient-to-b from-black to-transparent" />

//         {/* Bottom fade to black — taller and stronger so the overlaid text stays legible */}
//         <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black via-black/80 to-transparent" />

//         {/* Headline + copy + CTAs, overlaid on top of the image's bottom edge on every breakpoint */}
//         <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-10 sm:pb-14 md:pb-16 text-center">
//           <h1 className="mx-auto max-w-4xl font-black uppercase leading-[0.95] tracking-tight text-[#FF3EA5] text-4xl sm:text-6xl md:text-7xl">
//             Join Us and Bring Fandom to Life
//           </h1>

//           <p className="mt-6 text-white text-base sm:text-lg font-medium">
//             Explore jobs at Netflix House.
//           </p>

//           <div className="mt-8 flex flex-row items-center justify-center gap-4">
//             <button
//               type="button"
//               className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm sm:text-base font-bold text-black transition-transform hover:scale-[1.03] active:scale-[0.98]"
//             >
//               <SearchIcon />
//               Search Jobs
//             </button>

//             <button
//               type="button"
//               className="rounded-full bg-[#2a2a2a] px-6 py-3 text-sm sm:text-base font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
//             >
//               Learn More
//             </button>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

"use client";

import Image from "next/image";
import FindYourFitModal from "../modal/FIndYourFitModal";
import { useState } from "react";
import RukolixAppModal from "../modal/RukolixAppModal";

function SearchIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

// Shared markup for the headline/copy/CTAs so mobile and desktop stay in sync.
function HeroContent({ setIsOpen, setIsAppOpen }) {
  return (
    <>
      <h1 className="mx-auto max-w-4xl font-black uppercase leading-[0.95] tracking-tight text-rukolix-pink text-4xl sm:text-6xl md:text-7xl">
        Let's Redefine Africa Stories Together
      </h1>

      <p className="mt-6 text-white text-base sm:text-lg font-medium">
        Explore Rukolix Studios.
      </p>

      <div className="mt-8 flex flex-row items-center justify-center gap-4">
        <button
          type="button"
          className="flex items-center cursor-pointer gap-2 rounded-full bg-white px-6 py-3 text-sm sm:text-base font-bold text-black transition-transform hover:scale-[1.03] active:scale-[0.98]"
          onClick={() => setIsOpen(true)}
        >
          {/* <SearchIcon /> */}
          Quick Start
        </button>

        {/* <button
          type="button"
            className="rounded-full bg-[#2a2a2a] cursor-pointer px-6 py-3 text-sm sm:text-base font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
            onClick={() => setIsAppOpen(true)}
        >
          Join Distributor Program
        </button> */}
        <a
          href="/partners/distribute"
          className="rounded-full bg-[#2a2a2a] cursor-pointer px-6 py-3 text-sm sm:text-base font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
        >
          Distribute
        </a>
      </div>
    </>
  );
}

export default function Hero() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAppOpen, setIsAppOpen] = useState(false);

  return (
    <section className="relative w-full bg-black">
      <div className="relative h-[75vh] sm:h-[75vh] md:h-[85vh] w-full overflow-hidden bg-black">
        <Image
          src="/annie-spratt-sggw4-qDD54-unsplash.jpg"
          alt="Netflix House cast"
          fill
          priority
          className="object-cover object-top"
        />

        {/* Top fade to black */}
        <div className="absolute inset-x-0 top-0 h-32 sm:h-40 md:h-48 bg-gradient-to-b from-black to-transparent" />

        {/* Bottom fade to black — this is the band the content sits on top of,
            so it needs to be dark/tall enough on every breakpoint for the
            text to read clearly without a separate opaque panel */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 md:h-1/2 bg-gradient-to-t from-black via-black/80 to-transparent" />

        {/* Headline/copy/CTAs overlaid low on the image, on every breakpoint.
            Sits inside the fade band rather than over the visible subject,
            so the photo above it stays fully uncovered. */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-8 sm:pb-14 md:pb-[-90px] text-center">
          <HeroContent setIsOpen={setIsOpen} setIsAppOpen={setIsAppOpen} />
        </div>
      </div>
      <FindYourFitModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onSelect={(id) => console.log("Selected:", id)}
      />
      <RukolixAppModal isOpen={isAppOpen} onClose={() => setIsAppOpen(false)} />
    </section>
  );
}
