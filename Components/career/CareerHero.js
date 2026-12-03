// "use client";

// export default function CareerHero() {
//   return (
//     <section className="relative w-full overflow-hidden bg-[#0B0206]">
//       {/* Curtain / stage-light streak layers — animated */}
//       <div
//         className="absolute inset-0 curtain-streaks"
//         style={{
//           backgroundColor: "#170608",
//           backgroundImage: `
//             radial-gradient(ellipse 90px 140% at 0% 50%, rgba(255,80,55,0.95), transparent 65%),
//             radial-gradient(ellipse 60px 140% at 6% 50%, rgba(120,20,20,0.85), transparent 60%),
//             radial-gradient(ellipse 50px 140% at 13% 50%, rgba(200,60,45,0.55), transparent 60%),
//             radial-gradient(ellipse 70px 140% at 20% 50%, rgba(40,8,10,0.9), transparent 60%),
//             radial-gradient(ellipse 40px 140% at 27% 50%, rgba(150,35,30,0.4), transparent 60%),
//             radial-gradient(ellipse 90px 140% at 36% 50%, rgba(20,4,6,0.95), transparent 60%),
//             radial-gradient(ellipse 45px 140% at 44% 50%, rgba(90,20,20,0.3), transparent 60%),
//             radial-gradient(ellipse 100px 140% at 50% 50%, rgba(10,2,4,0.97), transparent 65%),
//             radial-gradient(ellipse 45px 140% at 57% 50%, rgba(90,20,20,0.3), transparent 60%),
//             radial-gradient(ellipse 90px 140% at 65% 50%, rgba(20,4,6,0.95), transparent 60%),
//             radial-gradient(ellipse 40px 140% at 73% 50%, rgba(150,35,30,0.4), transparent 60%),
//             radial-gradient(ellipse 70px 140% at 80% 50%, rgba(40,8,10,0.9), transparent 60%),
//             radial-gradient(ellipse 50px 140% at 87% 50%, rgba(200,60,45,0.55), transparent 60%),
//             radial-gradient(ellipse 60px 140% at 94% 50%, rgba(120,20,20,0.85), transparent 60%),
//             radial-gradient(ellipse 90px 140% at 100% 50%, rgba(255,80,55,0.95), transparent 65%)
//           `,
//         }}
//         aria-hidden="true"
//       />

//       {/* Fine vertical grain / fold texture */}
//       <div
//         className="absolute inset-0 mix-blend-overlay opacity-40 curtain-grain"
//         style={{
//           backgroundImage:
//             "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, transparent 1px, transparent 3px, rgba(0,0,0,0.08) 4px, transparent 5px)",
//         }}
//         aria-hidden="true"
//       />

//       {/* Top + bottom fade to black */}
//       <div
//         className="absolute inset-0"
//         style={{
//           background:
//             "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.55) 100%)",
//         }}
//         aria-hidden="true"
//       />

//       {/* Content */}
//       <div className="relative flex items-center justify-center px-4 py-20 sm:py-28 md:py-32">
//         <h2
//           className="text-center text-white uppercase font-black tracking-tight leading-[0.95] text-3xl sm:text-5xl md:text-6xl lg:text-7xl"
//           style={{
//             fontFamily: "'Anton', 'Arial Black', 'Helvetica Neue', sans-serif",
//             textShadow: "0 2px 24px rgba(0,0,0,0.5)",
//           }}
//         >
//           Be Part Of the Story
//         </h2>
//       </div>

//       <style jsx>{`
//         .curtain-streaks {
//           background-size: 140% 100%;
//           animation:
//             streakSweep 8s ease-in-out infinite alternate,
//             colorCycle 14s linear infinite;
//         }

//         .curtain-grain {
//           animation: grainDrift 6s ease-in-out infinite alternate;
//         }

//         @keyframes streakSweep {
//           0% {
//             background-position-x: -12%;
//           }
//           100% {
//             background-position-x: 12%;
//           }
//         }

//         @keyframes colorCycle {
//           0% {
//             filter: hue-rotate(0deg) saturate(1) brightness(1);
//           }
//           25% {
//             filter: hue-rotate(25deg) saturate(1.15) brightness(1.08);
//           }
//           50% {
//             filter: hue-rotate(-15deg) saturate(1.25) brightness(1.15);
//           }
//           75% {
//             filter: hue-rotate(20deg) saturate(1.1) brightness(1.05);
//           }
//           100% {
//             filter: hue-rotate(0deg) saturate(1) brightness(1);
//           }
//         }

//         @keyframes grainDrift {
//           0% {
//             background-position-x: 0px;
//           }
//           100% {
//             background-position-x: 12px;
//           }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           .curtain-streaks,
//           .curtain-grain {
//             animation: none;
//           }
//         }
//       `}</style>
//     </section>
//   );
// }

"use client";

export default function CareerHero() {
  return (
    <section className="relative w-full overflow-hidden bg-[#0B0206]">
      {/* Layer A — warm red/orange palette */}
      <div
        className="absolute inset-0 curtain-sweep curtain-layer-a"
        style={{
          backgroundColor: "#170608",
          backgroundImage: `
            radial-gradient(ellipse 90px 140% at 0% 50%, rgba(255,80,55,0.95), transparent 65%),
            radial-gradient(ellipse 60px 140% at 6% 50%, rgba(120,20,20,0.85), transparent 60%),
            radial-gradient(ellipse 50px 140% at 13% 50%, rgba(200,60,45,0.55), transparent 60%),
            radial-gradient(ellipse 70px 140% at 20% 50%, rgba(40,8,10,0.9), transparent 60%),
            radial-gradient(ellipse 40px 140% at 27% 50%, rgba(150,35,30,0.4), transparent 60%),
            radial-gradient(ellipse 90px 140% at 36% 50%, rgba(20,4,6,0.95), transparent 60%),
            radial-gradient(ellipse 45px 140% at 44% 50%, rgba(90,20,20,0.3), transparent 60%),
            radial-gradient(ellipse 100px 140% at 50% 50%, rgba(10,2,4,0.97), transparent 65%),
            radial-gradient(ellipse 45px 140% at 57% 50%, rgba(90,20,20,0.3), transparent 60%),
            radial-gradient(ellipse 90px 140% at 65% 50%, rgba(20,4,6,0.95), transparent 60%),
            radial-gradient(ellipse 40px 140% at 73% 50%, rgba(150,35,30,0.4), transparent 60%),
            radial-gradient(ellipse 70px 140% at 80% 50%, rgba(40,8,10,0.9), transparent 60%),
            radial-gradient(ellipse 50px 140% at 87% 50%, rgba(200,60,45,0.55), transparent 60%),
            radial-gradient(ellipse 60px 140% at 94% 50%, rgba(120,20,20,0.85), transparent 60%),
            radial-gradient(ellipse 90px 140% at 100% 50%, rgba(255,80,55,0.95), transparent 65%)
          `,
        }}
        aria-hidden="true"
      />

      {/* Layer B — magenta/gold palette, crossfades in over Layer A */}
      <div
        className="absolute inset-0 curtain-sweep curtain-layer-b"
        style={{
          backgroundColor: "#1a0512",
          backgroundImage: `
            radial-gradient(ellipse 90px 140% at 0% 50%, rgba(255,60,140,0.95), transparent 65%),
            radial-gradient(ellipse 60px 140% at 6% 50%, rgba(140,10,60,0.85), transparent 60%),
            radial-gradient(ellipse 50px 140% at 13% 50%, rgba(230,120,40,0.55), transparent 60%),
            radial-gradient(ellipse 70px 140% at 20% 50%, rgba(50,6,25,0.9), transparent 60%),
            radial-gradient(ellipse 40px 140% at 27% 50%, rgba(200,70,60,0.4), transparent 60%),
            radial-gradient(ellipse 90px 140% at 36% 50%, rgba(25,4,15,0.95), transparent 60%),
            radial-gradient(ellipse 45px 140% at 44% 50%, rgba(120,15,55,0.3), transparent 60%),
            radial-gradient(ellipse 100px 140% at 50% 50%, rgba(12,2,10,0.97), transparent 65%),
            radial-gradient(ellipse 45px 140% at 57% 50%, rgba(120,15,55,0.3), transparent 60%),
            radial-gradient(ellipse 90px 140% at 65% 50%, rgba(25,4,15,0.95), transparent 60%),
            radial-gradient(ellipse 40px 140% at 73% 50%, rgba(200,70,60,0.4), transparent 60%),
            radial-gradient(ellipse 70px 140% at 80% 50%, rgba(50,6,25,0.9), transparent 60%),
            radial-gradient(ellipse 50px 140% at 87% 50%, rgba(230,120,40,0.55), transparent 60%),
            radial-gradient(ellipse 60px 140% at 94% 50%, rgba(140,10,60,0.85), transparent 60%),
            radial-gradient(ellipse 90px 140% at 100% 50%, rgba(255,60,140,0.95), transparent 65%)
          `,
        }}
        aria-hidden="true"
      />

      {/* Fine vertical grain / fold texture */}
      <div
        className="absolute inset-0 mix-blend-overlay opacity-40 curtain-grain"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, transparent 1px, transparent 3px, rgba(0,0,0,0.08) 4px, transparent 5px)",
        }}
        aria-hidden="true"
      />

      {/* Top + bottom fade to black */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.55) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative flex items-center justify-center px-4 py-20 sm:py-28 md:py-32">
        <h2
          className="text-center text-white uppercase font-black tracking-tight leading-[0.95] text-3xl sm:text-5xl md:text-6xl lg:text-7xl"
          style={{
            fontFamily: "'Anton', 'Arial Black', 'Helvetica Neue', sans-serif",
            textShadow: "0 2px 24px rgba(0,0,0,0.5)",
          }}
        >
          Be Part Of the Story
        </h2>
      </div>

      <style jsx>{`
        .curtain-sweep {
          background-size: 140% 100%;
          animation: streakSweep 8s ease-in-out infinite alternate;
        }

        .curtain-layer-a {
          animation-name: streakSweep, fadeA;
          animation-duration: 8s, 12s;
          animation-timing-function: ease-in-out, ease-in-out;
          animation-iteration-count: infinite, infinite;
          animation-direction: alternate, alternate;
        }

        .curtain-layer-b {
          animation-name: streakSweep, fadeB;
          animation-duration: 8s, 12s;
          animation-timing-function: ease-in-out, ease-in-out;
          animation-iteration-count: infinite, infinite;
          animation-direction: alternate, alternate;
          opacity: 0;
        }

        .curtain-grain {
          animation: grainDrift 6s ease-in-out infinite alternate;
        }

        @keyframes streakSweep {
          0% {
            background-position-x: -12%;
          }
          100% {
            background-position-x: 12%;
          }
        }

        @keyframes fadeA {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.15;
          }
        }

        @keyframes fadeB {
          0%,
          100% {
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
        }

        @keyframes grainDrift {
          0% {
            background-position-x: 0px;
          }
          100% {
            background-position-x: 12px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .curtain-sweep,
          .curtain-grain {
            animation: none;
          }
          .curtain-layer-b {
            opacity: 0;
          }
        }
      `}</style>
    </section>
  );
}
