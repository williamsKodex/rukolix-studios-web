"use client";

import React from "react";

export default function DistributorHero({ POSTER_DATA }) {
  const totalItems = POSTER_DATA.length;

  return (
    <section className="relative w-full bg-[#030712] text-white flex flex-col items-center justify-start px-3 sm:px-6 pt-2 pb-8 sm:pb-12 overflow-hidden font-sans">
      {/* Dynamic Keyframe for Smooth Orbital Motion */}
      <style jsx>{`
        @keyframes orbitRotate {
          0% {
            transform: rotate(0deg);
          }

          100% {
            transform: rotate(-360deg);
          }
        }

        .orbit-spin {
          animation: orbitRotate 28s linear infinite;
        }
      `}</style>

      {/* Background Radial Glow */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(67, 15, 15, 0.65) 0%, rgba(3, 7, 18, 1) 80%)",
        }}
      />

      {/* Main Container */}
      <div className="relative w-full max-w-5xl z-10 flex flex-col items-center">
        {/* Dark Rounded Screen Panel */}
        <div className="relative w-full h-[280px] xs:h-[320px] sm:h-[380px] md:h-[440px] bg-[#050608] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col items-center justify-end">
          {/* Circular Continuous Orbit Container */}
          <div className="absolute top-[68%] sm:top-[64%] md:top-[60%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] xs:w-[420px] sm:w-[580px] md:w-[720px] h-[300px] xs:h-[420px] sm:h-[580px] md:h-[720px] pointer-events-none z-10">
            <div className="relative w-full h-full orbit-spin">
              {POSTER_DATA.map((imageUrl, index) => {
                const angle = (index / totalItems) * 360;

                return (
                  <div
                    key={`poster-${index}`}
                    className="absolute top-0 left-1/2 -translate-x-1/2 origin-[50%_100%]"
                    style={{
                      transform: `rotate(${angle}deg)`,
                      height: "50%",
                    }}
                  >
                    <div className="relative -top-2 xs:-top-4 sm:-top-6 w-14 h-20 xs:w-18 xs:h-26 sm:w-24 sm:h-34 md:w-28 md:h-40 rounded-lg xs:rounded-xl sm:rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-black/60 backdrop-blur-sm -translate-x-1/2">
                      <img
                        src={imageUrl}
                        alt="African film and entertainment"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* African Entertainment Horizon */}
          <div
            className="absolute -bottom-[180px] xs:-bottom-[220px] sm:-bottom-[290px] md:-bottom-[350px] w-[450px] xs:w-[600px] sm:w-[820px] md:w-[1000px] h-[280px] xs:h-[380px] sm:h-[520px] md:h-[640px] rounded-[50%] z-20 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 18%, rgba(239, 68, 68, 0.9) 0%, rgba(220, 38, 38, 0.55) 25%, rgba(153, 27, 27, 0.2) 48%, rgba(3, 7, 18, 0.98) 78%)",
              boxShadow: "0 -25px 90px rgba(220, 38, 38, 0.45)",
            }}
          />

          {/* Horizon Edge Highlight Ring */}
          <div
            className="absolute -bottom-[160px] xs:-bottom-[200px] sm:-bottom-[270px] md:-bottom-[330px] w-[380px] xs:w-[520px] sm:w-[740px] md:w-[900px] h-[250px] xs:h-[340px] sm:h-[470px] md:h-[580px] rounded-[50%] z-20 pointer-events-none opacity-85"
            style={{
              borderTop: "2px solid rgba(254, 226, 226, 0.95)",
              boxShadow: "0 -15px 45px rgba(252, 165, 165, 0.7)",
            }}
          />
        </div>

        {/* Corner Brackets & Text Content */}
        <div className="relative w-full max-w-4xl pt-6 sm:pt-8 pb-2 sm:pb-4 px-4 sm:px-6 flex flex-col items-center text-center">
          {/* Red Corner Brackets */}
          <div className="absolute top-0 left-1 sm:left-4 w-6 h-6 sm:w-10 sm:h-10 border-t-2 sm:border-t-4 border-l-2 sm:border-l-4 border-[#E50914] rounded-tl-lg sm:rounded-tl-xl" />
          <div className="absolute top-0 right-1 sm:right-4 w-6 h-6 sm:w-10 sm:h-10 border-t-2 sm:border-t-4 border-r-2 sm:border-r-4 border-[#E50914] rounded-tr-lg sm:rounded-tr-xl" />
          <div className="absolute bottom-0 left-1 sm:left-4 w-6 h-6 sm:w-10 sm:h-10 border-b-2 sm:border-b-4 border-l-2 sm:border-l-4 border-[#E50914] rounded-bl-lg sm:rounded-bl-xl" />
          <div className="absolute bottom-0 right-1 sm:right-4 w-6 h-6 sm:w-10 sm:h-10 border-b-2 sm:border-b-4 border-r-2 sm:border-r-4 border-[#E50914] rounded-br-lg sm:rounded-br-xl" />

          {/* Rukolix Distributor Label */}
          <div className="flex items-center gap-1.5 mb-2 sm:mb-3">
            <span className="text-white/80 font-bold text-[10px] sm:text-xs tracking-widest uppercase">
              RUKOLIX DISTRIBUTION
            </span>
          </div>
          {/* Main Title */}
          <h2 className="text-2xl xs:text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-white mb-3 sm:mb-4 leading-none">
            SUPPORTING AFRICA INDUSTRY
          </h2>
          {/* Description */}
          <p className="text-[11px] xs:text-xs sm:text-sm md:text-base text-gray-300 max-w-2xl font-normal leading-relaxed px-2">
            Bring your films and stories to Rukolix and connect with audiences
            across Africa and beyond. We are building a digital distribution
            platform designed to help distributors, producers, and content
            owners reach new audiences, increase content discovery, and
            understand how their content performs.
          </p>
        </div>
      </div>
    </section>
  );
}
