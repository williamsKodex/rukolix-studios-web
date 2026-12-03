// "use client";

// import { motion, useReducedMotion } from "framer-motion";

// /**
//  * RotatingPosterCarousel
//  * A premium 3D rotating poster turntable built with plain CSS 3D transforms
//  * (perspective / preserve-3d / rotateY / translateZ) driven by a single CSS
//  * @keyframes animation, plus a light touch of framer-motion for entrance.
//  * No 3D/canvas library needed - runs on GPU-accelerated CSS, stays cheap to
//  * render, and honors prefers-reduced-motion automatically.
//  *
//  * The whole ring spins continuously; posters are mounted at fixed angles
//  * around it (no per-item fade in/out).
//  */

// const DEFAULT_POSTERS = [
//   {
//     id: "p1",
//     title: "Savanna King",
//     subtitle: "Drama · 2026",
//     imageUrl:
//       "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
//   },
//   {
//     id: "p2",
//     title: "Lagos Nights",
//     subtitle: "Thriller · 2025",
//     imageUrl:
//       "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?q=80&w=800&auto=format&fit=crop",
//   },
//   {
//     id: "p3",
//     title: "River of Gold",
//     subtitle: "Epic · 2026",
//     imageUrl:
//       "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=800&auto=format&fit=crop",
//   },
//   {
//     id: "p4",
//     title: "Crown of Ashes",
//     subtitle: "Drama · 2024",
//     imageUrl:
//       "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=800&auto=format&fit=crop",
//   },
//   {
//     id: "p5",
//     title: "Harmattan",
//     subtitle: "Romance · 2025",
//     imageUrl:
//       "https://images.unsplash.com/photo-1517602302552-471fe67acf66?q=80&w=800&auto=format&fit=crop",
//   },
// ];

// export default function RotatingPosterCarousel({
//   posters = DEFAULT_POSTERS,
//   radius = 220,
//   durationSeconds = 26,
//   className = "",
//   heightClass = "h-[420px]",
// }) {
//   const prefersReducedMotion = useReducedMotion();
//   const n = posters.length;
//   const angleStep = 360 / n;

//   const cardWidth = Math.round(radius * 0.62);
//   const cardHeight = Math.round(cardWidth * 1.45);
//   const ringId = "rukolix-poster-ring";

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 16 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.6, ease: "easeOut" }}
//       className={`relative ${heightClass} w-full select-none ${className}`}
//     >
//       {/* ambient glow behind the turntable */}
//       <div
//         className="pointer-events-none absolute inset-0 rounded-full opacity-40 blur-[90px]"
//         style={{
//           background:
//             "radial-gradient(closest-side, rgba(234,179,8,0.35), transparent 70%)",
//         }}
//       />

//       <div
//         className="poster-scene relative flex h-full w-full items-center justify-center"
//         style={{ perspective: "1400px" }}
//       >
//         <div
//           className={`poster-rig relative ${
//             prefersReducedMotion ? "poster-rig--paused" : ""
//           }`}
//           style={{ width: 1, height: 1, transformStyle: "preserve-3d" }}
//         >
//           {/* turntable base, rendered as a thin rotating ring */}
//           <div
//             className="absolute rounded-full"
//             style={{
//               width: radius * 2 + cardWidth * 0.6,
//               height: 18,
//               left: -(radius + cardWidth * 0.3),
//               top: -9,
//               transformStyle: "preserve-3d",
//               transform: "rotateX(90deg)",
//               background:
//                 "linear-gradient(90deg, rgba(45,212,191,0.25) 0%, rgba(234,179,8,0.6) 50%, rgba(255,127,109,0.25) 100%)",
//               boxShadow: "0 0 30px 4px rgba(234,179,8,0.25)",
//               opacity: 0.85,
//             }}
//           />

//           {posters.map((p, i) => {
//             const angle = angleStep * i;
//             return (
//               <div
//                 key={p.id}
//                 className="absolute"
//                 style={{
//                   left: -cardWidth / 2,
//                   top: -cardHeight / 2,
//                   width: cardWidth,
//                   height: cardHeight,
//                   transformStyle: "preserve-3d",
//                   transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
//                 }}
//               >
//                 <div className="relative h-full w-full overflow-hidden rounded-xl border-2 border-amber-300/60 bg-black/40 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
//                   <img
//                     src={p.imageUrl}
//                     alt={p.title}
//                     className="h-full w-full object-cover"
//                     draggable={false}
//                   />
//                   <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
//                   <div className="absolute inset-x-0 bottom-0 px-2 py-1.5">
//                     <p className="text-[9px] font-medium uppercase tracking-[0.15em] text-amber-300/90">
//                       {p.subtitle}
//                     </p>
//                     <h3 className="text-xs font-bold leading-tight text-white sm:text-sm">
//                       {p.title}
//                     </h3>
//                   </div>
//                 </div>
//               </div>
//             );
//           })}

//           {/* center column, ties the ring together visually */}
//           <div
//             className="absolute rounded-full"
//             style={{
//               width: 4,
//               height: cardHeight + 60,
//               left: -2,
//               top: -(cardHeight + 60) / 2,
//               transformStyle: "preserve-3d",
//               background:
//                 "linear-gradient(180deg, rgba(45,212,191,0.4), rgba(234,179,8,0.6), rgba(255,127,109,0.4))",
//               opacity: 0.5,
//             }}
//           />
//         </div>
//       </div>

//       {/* floor shadow, grounds the turntable */}
//       <div
//         className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full"
//         style={{
//           width: "60%",
//           height: 24,
//           background:
//             "radial-gradient(closest-side, rgba(0,0,0,0.4), transparent 75%)",
//         }}
//       />

//       <style>{`
//         @keyframes ${ringId}-spin {
//           from { transform: rotateY(0deg); }
//           to { transform: rotateY(360deg); }
//         }
//         .poster-rig {
//           animation: ${ringId}-spin ${durationSeconds}s linear infinite;
//           will-change: transform;
//         }
//         .poster-rig--paused {
//           animation-play-state: paused;
//         }
//         .poster-scene:hover .poster-rig {
//           animation-play-state: paused;
//         }
//       `}</style>
//     </motion.div>
//   );
// }

"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

/**
 * ProductShelf3D
 * A reusable, premium 3D rotating product shelf built with plain CSS 3D
 * transforms (perspective / preserve-3d / rotateY / translateZ) plus a
 * light touch of framer-motion for entrance + idle float. No 3D/canvas
 * library is introduced - everything runs on GPU-accelerated CSS, so it
 * stays cheap to render and honors prefers-reduced-motion automatically.
 *
 * Used on: desktop homepage hero, desktop login, desktop registration.
 */

const DEFAULT_SHELVES = [
  {
    radius: 190,
    y: -84,
    items: [
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Sneakers",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Electronics",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Handbags",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Trading Cards",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Apparel",
      },
    ],
  },
  {
    radius: 165,
    y: 34,
    items: [
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Gaming",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Beauty",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Figurines",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Toys",
      },
    ],
  },
  {
    radius: 190,
    y: 150,
    items: [
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Women",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Men",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Kids",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Home",
      },
      {
        src: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=800&auto=format&fit=crop",
        label: "Accessories",
      },
    ],
  },
];

function ShelfRing({ radius, y, items }) {
  const angleStep = 360 / items.length;

  return (
    <div
      className="absolute left-1/2 top-1/2"
      style={{ transformStyle: "preserve-3d", transform: `translateY(${y}px)` }}
    >
      {/* the physical plank/shelf, rendered as a thin rotating ring */}
      <div
        className="absolute rounded-full"
        style={{
          width: radius * 2 + 92,
          height: 22,
          left: -(radius + 46),
          top: -11,
          transformStyle: "preserve-3d",
          transform: "rotateX(90deg)",
          background:
            "linear-gradient(90deg, var(--gold-dark) 0%, var(--gold) 50%, var(--gold-dark) 100%)",
          boxShadow: "0 0 24px 2px rgba(212,175,55,0.35)",
          opacity: 0.85,
        }}
      />

      {items.map((item, i) => {
        const angle = angleStep * i;
        return (
          <div
            key={item.label + i}
            className="absolute"
            style={{
              left: -56,
              top: -80,
              width: 112,
              height: 150,
              transformStyle: "preserve-3d",
              transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
            }}
          >
            <div className="relative w-full h-full rounded-lg overflow-hidden border-2 border-brand-gold/70 shadow-[0_10px_30px_rgba(0,0,0,0.35)] bg-surface">
              <Image
                src={item.src}
                alt={item.label}
                fill
                sizes="112px"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-2 py-1.5">
                <span className="font-tag text-[9px] tracking-wide text-brand-cream uppercase">
                  {item.label}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function RotatingPosterCarousel({
  shelves = DEFAULT_SHELVES,
  className = "",
  heightClass = "h-[460px]",
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`relative ${heightClass} w-full select-none ${className}`}
      aria-hidden="true"
    >
      {/* ambient glow behind the shelf */}
      <div
        className="absolute inset-0 rounded-full blur-3xl opacity-40"
        style={{
          background:
            "radial-gradient(closest-side, var(--gold-tint), transparent 70%)",
        }}
      />

      <div className="shelf-scene relative w-full h-full flex items-center justify-center">
        <div
          className={`shelf-rig relative ${prefersReducedMotion ? "!animate-none" : ""}`}
          style={{
            width: 1,
            height: 1,
            animationPlayState: prefersReducedMotion ? "paused" : undefined,
          }}
        >
          {shelves.map((shelf, idx) => (
            <ShelfRing key={idx} {...shelf} />
          ))}

          {/* center pedestal column, ties the rings together visually */}
          <div
            className="absolute left-1/2 top-1/2 rounded-full"
            style={{
              width: 6,
              height: 320,
              left: -3,
              top: -160,
              transformStyle: "preserve-3d",
              background:
                "linear-gradient(180deg, var(--gold-tint), var(--gold), var(--gold-dark))",
              opacity: 0.55,
            }}
          />
        </div>
      </div>

      {/* floor shadow */}
      <div
        className="absolute left-1/2 bottom-2 -translate-x-1/2 rounded-full"
        style={{
          width: "70%",
          height: 28,
          background:
            "radial-gradient(closest-side, rgba(0,0,0,0.35), transparent 75%)",
        }}
      />
    </motion.div>
  );
}
