"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { ChevronRight } from "lucide-react";
import MovieCard from "./MovieCard";
// import MovieCard from "./MovieCard";

/**
 * RukolixRows
 *
 * A reusable, horizontally-scrolling media row: title header, a track of
 * MovieCards, and left/right arrow controls that slide by one "page" at a
 * time (mirrors Netflix's row-paging behavior). Arrows fade in on hover and
 * hide themselves at either end of the track.
 *
 * @param {{
 *   title: string,
 *   items: import("./MovieCard").MovieCardData[],
 *   showTitleChevron?: boolean,
 *   onTitleClick?: () => void,
 * }} props
 */
export default function RukolixRows({
  title,
  items,
  showTitleChevron = false,
  onTitleClick,
}) {
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows]);

  const slide = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    // Slide by ~90% of the visible track width, like Netflix's row paging.
    const amount = el.clientWidth * 0.9 * (direction === "left" ? -1 : 1);
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <>
      {items.length !== 0 && (
        <section className="group/row relative py-4">
          {/* Row title */}
          <button
            type="button"
            onClick={onTitleClick}
            className="mb-3 flex items-center gap-1 px-4 text-xl font-bold text-white sm:px-8 md:text-2xl"
          >
            {title}
            {showTitleChevron && (
              <ChevronRight className="h-5 w-5 translate-x-0 opacity-0 transition-all duration-200 group-hover/row:translate-x-1 group-hover/row:opacity-100" />
            )}
          </button>

          <div className="relative">
            {/* Left arrow */}
            {canScrollLeft && (
              <button
                type="button"
                aria-label="Scroll left"
                onClick={() => slide("left")}
                className="absolute left-0 top-0 z-30 hidden h-full w-12 items-center justify-center bg-black/40 opacity-0 transition-opacity duration-200 hover:bg-black/60 group-hover/row:opacity-100 sm:flex"
              >
                <ChevronRight className="h-8 w-8 rotate-180 text-white" />
              </button>
            )}

            {/* Card track */}
            <div
              ref={trackRef}
              className="flex gap-2 overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] snap-x snap-mandatory sm:px-8 sm:gap-3 [&::-webkit-scrollbar]:hidden"
            >
              {items.map((movie, i) => (
                <MovieCard key={movie.id} movie={movie} priority={i < 6} />
              ))}
            </div>

            {/* Right arrow */}
            {canScrollRight && (
              <button
                type="button"
                aria-label="Scroll right"
                onClick={() => slide("right")}
                className="absolute right-0 top-0 z-30 hidden h-full w-12 items-center justify-center bg-black/40 opacity-0 transition-opacity duration-200 hover:bg-black/60 group-hover/row:opacity-100 sm:flex"
              >
                <ChevronRight className="h-8 w-8 text-white" />
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
