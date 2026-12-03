"use client";

import React from "react";

export default function LocalStoriesHeader() {
  return (
    <section className="relative w-full bg-[#030712] py-16 sm:py-20 md:py-24 px-4 flex flex-col items-center justify-center text-center overflow-hidden font-sans">
      {/* Dark Blue Radial Background Glow matching the screenshot */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(15, 32, 67, 0.85) 0%, rgba(3, 7, 18, 1) 75%)",
        }}
      />

      {/* Content Container */}
      <div className="relative z-10 flex flex-col items-center max-w-3xl mx-auto">
        {/* Main Heading */}
        <h1 className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-white mb-3 sm:mb-4 leading-none">
          AFRICA COMPANIES
        </h1>

        {/* Subtitle Description */}
        <p className="text-xs sm:text-sm md:text-base text-gray-300 font-normal leading-relaxed max-w-lg px-2">
          Explore the companies behind our series and films on countries, cities
          and communities around africa.
        </p>
      </div>
    </section>
  );
}
