"use client";

import Image from "next/image";

/**
 * @typedef {"top10" | "recentlyAdded" | "leavingSoon" | null} MovieBadge
 *
 * @typedef {Object} MovieCardData
 * @property {string} id
 * @property {string} title
 * @property {string} image
 * @property {MovieBadge} [badge]
 */

const badgeLabel = {
  recentlyAdded: "Recently Added",
  leavingSoon: "Leaving Soon",
};

/**
 * @param {{ movie: MovieCardData, priority?: boolean }} props
 */
export default function MovieCard({ movie, priority = false }) {
  return (
    <div className="group/card relative w-[220px] shrink-0 snap-start select-none">
      {/* Poster */}
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-neutral-800 shadow-lg transition-transform duration-300 ease-out group-hover/card:z-20 group-hover/card:scale-110 group-hover/card:shadow-2xl group-hover/card:shadow-black/60">
        <Image
          src={movie.image}
          alt={movie.title}
          fill
          priority={priority}
          sizes="220px"
          className="object-cover"
        />

        {/* Small "N" logo mark, top-left */}
        <span className="absolute left-1.5 top-1.5 select-none text-lg font-black italic leading-none text-red-600 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
          N
        </span>

        {/* Top-10 corner ribbon */}
        {movie.badge === "top10" && (
          <div className="absolute right-0 top-0 flex h-10 w-10 flex-col items-center justify-center bg-red-600 text-center leading-none text-white">
            <span className="text-[9px] font-bold tracking-wide">TOP</span>
            <span className="text-sm font-extrabold">10</span>
          </div>
        )}

        {/* Bottom status ribbon */}
        {(movie.badge === "recentlyAdded" || movie.badge === "leavingSoon") && (
          <div className="absolute bottom-2 left-2 rounded-sm bg-red-600 px-2 py-1 text-[11px] font-semibold text-white">
            {badgeLabel[movie.badge]}
          </div>
        )}

        {/* Subtle bottom gradient for legibility on hover */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover/card:opacity-100" />
      </div>

      {/* Caption */}
      <p className="mt-2 line-clamp-2 text-center text-sm text-gray-200 transition-colors duration-200 group-hover/card:text-white">
        {movie.title}
      </p>
    </div>
  );
}
