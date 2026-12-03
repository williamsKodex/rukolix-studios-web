"use client";

import React from "react";
import { Menu, Search } from "lucide-react";

export default function DistributorHeader() {
  return (
    <header className="sticky top-4 z-50 w-full flex justify-center px-4 pointer-events-none">
      <nav
        className="
          pointer-events-auto
          flex items-center justify-between
          w-[380px] sm:w-[460px] h-[52px]
          px-6 rounded-full
          bg-[#0d111a]/70
          backdrop-blur-md -webkit-backdrop-blur-md
          border border-white/10
          shadow-2xl shadow-black/50
          transition-all duration-300
        "
      >
        {/* Left Menu Icon */}
        <button
          type="button"
          className="text-white/90 hover:text-white transition-colors focus:outline-none"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5 stroke-[2]" />
        </button>

        {/* Center Logo: THE [NETFLIX] EFFECT */}
        <div className="flex items-center gap-1.5 font-black tracking-widest text-white text-base sm:text-lg select-none">
          <span>RUKOLIX</span>
          <div className="relative px-2 py-0.5 flex items-center justify-center">
            {/* Red Focus Corner Brackets */}
            <span className="absolute left-0 top-0 w-2 h-2 border-t-2 border-l-2 border-[#E50914]" />
            <span className="absolute right-0 top-0 w-2 h-2 border-t-2 border-r-2 border-[#E50914]" />
            <span className="absolute left-0 bottom-0 w-2 h-2 border-b-2 border-l-2 border-[#E50914]" />
            <span className="absolute right-0 bottom-0 w-2 h-2 border-b-2 border-r-2 border-[#E50914]" />

            <span className="text-[#E50914] font-black tracking-wider text-sm sm:text-base leading-none px-0.5">
              DISTRIBUTOR
            </span>
          </div>
          <span>PROGRAM</span>
        </div>

        {/* Right Search Icon */}
        <button
          type="button"
          className="text-white/90 hover:text-white transition-colors focus:outline-none"
          aria-label="Search"
        >
          <Search className="w-5 h-5 stroke-[2]" />
        </button>
      </nav>
    </header>
  );
}
