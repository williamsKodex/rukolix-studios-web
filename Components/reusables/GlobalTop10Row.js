"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import Top10Card from "./Top10Card";

/**
 * GlobalTop10Row
 *
 * Reusable "Global Top 10 Movies" row: heading, a date-range pill dropdown,
 * and a horizontally-scrolling track of ranked cards with giant outlined
 * numerals bleeding across each poster's left edge, plus arrow paging.
 *
 * @param {{
 *   title?: string,
 *   dateRangeLabel: string,
 *   items: import("./Top10Card").Top10ItemData[],
 *   onDateRangeClick?: () => void,
 * }} props
 */
export default function GlobalTop10Row({
  title = "Global Top 10 Movies",
  dateRangeLabel,
  items,
  onDateRangeClick,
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
    const amount = el.clientWidth * 0.9 * (direction === "left" ? -1 : 1);
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <section className="bg-black px-4 py-10 sm:px-10">
      {/* Heading */}
      <h2 className="text-3xl font-bold text-white">{title}</h2>

      {/* Date range pill */}
      <button
        type="button"
        onClick={onDateRangeClick}
        className="mt-4 flex items-center gap-2 rounded-full border border-white/40 px-4 py-1.5 text-sm text-white transition hover:border-white"
      >
        {dateRangeLabel}
        <ChevronDown className="h-4 w-4" />
      </button>

      {/* Card track */}
      <div className="relative mt-10">
        {canScrollLeft && (
          <button
            type="button"
            aria-label="Scroll left"
            onClick={() => slide("left")}
            className="absolute left-0 top-1/2 z-40 -translate-y-1/2 text-white/70 transition hover:text-white"
          >
            <ChevronLeft className="h-8 w-8" />
          </button>
        )}

        <div
          ref={trackRef}
          className="flex items-end overflow-x-auto scroll-smooth pb-2 pl-10 pr-10 [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, i) => (
            <Top10Card
              key={item.id}
              item={item}
              zIndex={i + 1}
              isFirst={i === 0}
            />
          ))}
        </div>

        {canScrollRight && (
          <button
            type="button"
            aria-label="Scroll right"
            onClick={() => slide("right")}
            className="absolute right-0 top-1/2 z-40 -translate-y-1/2 text-white/70 transition hover:text-white"
          >
            <ChevronRight className="h-8 w-8" />
          </button>
        )}
      </div>
    </section>
  );
}
