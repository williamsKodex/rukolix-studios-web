"use client";

import Image from "next/image";
import { Plus, Play } from "lucide-react";

/**
 * @typedef {Object} Top10ItemData
 * @property {string} id
 * @property {string|number} rank
 * @property {string} title
 * @property {string} image
 * @property {string} [titleColor] Tailwind text color class for the title overlay, e.g. "text-white"
 */

/**
 * Single Top-10 card: giant outlined rank numeral bleeding off the left
 * edge, poster, title overlay, and My List / Watch hover controls.
 *
 * @param {{ item: Top10ItemData, zIndex: number, isFirst: boolean }} props
 */
export default function Top10Card({ item, zIndex, isFirst }) {
  return (
    <div
      className={`group/top10 relative flex shrink-0 items-end ${isFirst ? "" : "-ml-11"}`}
      style={{ zIndex }}
    >
      {/* Giant outlined rank numeral */}
      <span
        className="relative select-none pb-2 pr-1 text-[150px] font-black italic leading-none text-transparent"
        style={{
          WebkitTextStroke: "2px rgba(255,255,255,0.55)",
        }}
      >
        {item.rank}
      </span>

      {/* Poster card */}
      <div className="relative -ml-9 aspect-[2/3] w-[190px] shrink-0 overflow-hidden rounded-md bg-neutral-800 shadow-xl">
        <Image
          src={item.image}
          alt={item.title}
          fill
          sizes="190px"
          className="object-cover"
        />

        {/* Bottom gradient for title legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

        {/* Title */}
        <span
          className={`absolute bottom-16 left-3 right-3 text-xl font-extrabold italic leading-tight drop-shadow ${
            item.titleColor || "text-white"
          }`}
        >
          {item.title}
        </span>

        {/* My List / Watch controls */}
        <div className="absolute bottom-3 left-0 right-0 flex items-start justify-center gap-6 opacity-0 transition-opacity duration-200 group-hover/top10:opacity-100">
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-label="Add to My List"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-black/40 text-white transition hover:border-white"
            >
              <Plus className="h-4 w-4" />
            </button>
            <span className="text-[11px] text-white">My List</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-label={`Watch ${item.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-black/40 text-white transition hover:border-white"
            >
              <Play className="h-3.5 w-3.5 fill-white" />
            </button>
            <span className="text-[11px] text-white">Watch</span>
          </div>
        </div>
      </div>
    </div>
  );
}
