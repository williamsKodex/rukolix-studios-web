"use client";

import React from "react";

const STATS_DATA = [
  {
    imageSrc:
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800&auto=format&fit=crop&q=80",
    imageAlt: "Film production and cinema",
    number: "01",
    label: "MORE REACH",
    description:
      "Put your films in front of audiences actively looking for African stories, with a platform built around African entertainment and the global African diaspora.",
    imagePositionMobile: "left",
  },
  {
    imageSrc: "/analysis.png",
    imageAlt: "Digital content and audience analytics",
    number: "02",
    label: "BETTER INSIGHTS",
    description:
      "Access content performance insights that can help you understand audience engagement, viewing activity, and how your titles are performing on Rukolix.",
    imagePositionMobile: "right",
  },
];

export default function ImpactStatsSection() {
  return (
    <section className="w-full bg-[#040817] py-8 sm:py-12 px-3 sm:px-6 md:px-12 flex items-center justify-center font-sans">
      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
        {STATS_DATA.map((stat, index) => {
          const isImageRightOnMobile = stat.imagePositionMobile === "right";

          return (
            <div
              key={index}
              className={`grid grid-cols-2 bg-[#0a0f29] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/5 ${
                isImageRightOnMobile ? "direction-rtl" : ""
              }`}
            >
              {/* Image Container */}
              <div
                className={`w-full relative min-h-[160px] xs:min-h-[200px] sm:min-h-[240px] ${
                  isImageRightOnMobile ? "order-2 md:order-1" : "order-1"
                }`}
              >
                <img
                  src={stat.imageSrc}
                  alt={stat.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Content Container */}
              <div
                className={`w-full p-3 xs:p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center text-center bg-[#070b21] ${
                  isImageRightOnMobile ? "order-1 md:order-2" : "order-2"
                }`}
              >
                <h2 className="text-3xl xs:text-4xl sm:text-6xl md:text-7xl font-black text-[#E50914] tracking-tight leading-none mb-1 sm:mb-2 font-mono">
                  {stat.number}
                </h2>

                <h3 className="text-xs xs:text-sm sm:text-xl md:text-2xl font-black text-white tracking-wider uppercase mb-2 sm:mb-4">
                  {stat.label}
                </h3>

                <p className="text-[10px] xs:text-xs sm:text-sm text-[#8a9bbd] leading-relaxed font-medium max-w-xs">
                  {stat.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
