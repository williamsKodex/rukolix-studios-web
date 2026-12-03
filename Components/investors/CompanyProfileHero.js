"use client";

import React from "react";

export default function CompanyProfileHero() {
  return (
    <div className="w-full bg-black text-white font-sans overflow-hidden">
      <div className="relative w-full min-h-[480px] flex flex-col md:flex-row items-stretch">
        {/* Left Hero Container with Background Image */}
        <div className="relative flex-1 flex flex-col justify-center px-8 py-12 md:px-16 lg:px-20 z-10">
          {/* African Cinema / Entertainment Background */}
          <div
            className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=1600&auto=format&fit=crop')`,
            }}
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 z-0 bg-gradient-to-r from-black/90 via-black/75 to-black/65" />

          {/* Left Text Content */}
          <div className="relative z-10 max-w-3xl">
            <span className="inline-block text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-[#E50914] mb-4">
              RUKOLIX
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 text-white">
              Company Profile
            </h1>

            <p className="text-sm sm:text-base md:text-lg leading-relaxed text-gray-200 font-normal max-w-2xl">
              Rukolix is an African streaming and entertainment technology
              platform built to make African stories easier to discover, stream,
              and experience. We connect audiences with movies and entertainment
              while giving filmmakers, producers, and creators new opportunities
              for digital distribution, audience discovery, and content
              performance.
            </p>

            <p className="text-sm sm:text-base md:text-lg leading-relaxed text-gray-300 font-normal max-w-2xl mt-5">
              Built by Africans for Africans and the diaspora, Rukolix is
              redefining how African stories reach audiences in a digital-first
              world.
            </p>
          </div>
        </div>

        {/* Vertical Red Accent Divider */}
        <div className="w-full h-3 md:h-auto md:w-16 bg-[#E50914] shrink-0 z-20" />

        {/* Right Panel: Rukolix Information */}
        <div className="w-full md:w-[380px] lg:w-[420px] bg-[#141414] shrink-0 flex flex-col justify-center p-8 md:p-12 z-10">
          <div className="space-y-8">
            {/* Company */}
            <div>
              <span className="text-xs font-bold tracking-[0.18em] text-gray-400 uppercase block mb-2">
                Company
              </span>

              <div className="text-3xl sm:text-4xl font-extrabold text-white">
                Rukolix Studios Limited
              </div>

              <p className="text-sm text-gray-400 mt-2">
                African Streaming & Entertainment Company
              </p>
            </div>

            {/* Mission */}
            <div className="border-t border-white/10 pt-6">
              <span className="text-xs font-bold tracking-[0.18em] text-gray-400 uppercase block mb-2">
                Our Mission
              </span>

              <p className="text-sm sm:text-base leading-relaxed text-gray-200">
                To empower African stories, connect them with audiences, and
                build a stronger digital ecosystem for African entertainment.
              </p>
            </div>

            {/* Positioning */}
            <div className="border-t border-white/10 pt-6">
              <span className="text-xs font-bold tracking-[0.18em] text-gray-400 uppercase block mb-2">
                Built For
              </span>

              <p className="text-sm sm:text-base leading-relaxed text-gray-200">
                African audiences, filmmakers, producers, creators, and the
                global African diaspora.
              </p>
            </div>

            {/* Tagline */}
            <div className="border-t border-white/10 pt-6">
              <span className="text-xs font-bold tracking-[0.18em] text-[#E50914] uppercase block mb-2">
                Rukolix Vision
              </span>

              <p className="text-lg sm:text-xl font-bold text-white">
                Stream Redefined African Stories.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
