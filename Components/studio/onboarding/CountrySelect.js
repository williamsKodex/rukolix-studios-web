"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { COUNTRY_COORDS } from "@/lib/geo/countryCoordinates";

export const COUNTRIES = Object.entries(COUNTRY_COORDS)
  .map(([code, c]) => ({ code, name: c.name }))
  .sort((a, b) => a.name.localeCompare(b.name));

/** 🇳🇬 from "NG" (regional indicator letters). */
export function flagOf(code) {
  if (!code || code.length !== 2) return "🌍";
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export function countryName(code) {
  return COUNTRY_COORDS[code]?.name || code;
}

// Shown first when the search box is empty.
const POPULAR = ["NG", "GH", "KE", "ZA", "US", "GB"];

const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "");

/**
 * Searchable country picker (combobox). Type a name or ISO code, use the
 * arrow keys and Enter, or click.
 *
 * mode="select": shows the chosen country; onChange(code).
 * mode="add":    always empty, for adding to a list; `exclude` hides codes
 *                already added.
 */
export default function CountrySelect({ value, onChange, mode = "select", exclude = [], placeholder, disabled, invalid }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const listId = useId();

  const options = useMemo(() => {
    const q = normalize(query.trim());
    const pool = COUNTRIES.filter((c) => !exclude.includes(c.code));
    if (!q) {
      const popular = POPULAR.map((code) => pool.find((c) => c.code === code)).filter(Boolean);
      return [...popular, ...pool.filter((c) => !POPULAR.includes(c.code))];
    }
    const starts = [];
    const contains = [];
    pool.forEach((c) => {
      const name = normalize(c.name);
      if (c.code.toLowerCase() === q || name.startsWith(q)) starts.push(c);
      else if (name.includes(q)) contains.push(c);
    });
    return [...starts, ...contains];
  }, [query, exclude]);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Keep the highlighted option in view.
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (code) => {
    onChange(code);
    setQuery("");
    setOpen(false);
    if (mode === "add") inputRef.current?.focus();
  };

  const onKeyDown = (e) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      setOpen(true);
      e.preventDefault();
      return;
    }
    if (e.key === "ArrowDown") {
      setActive((i) => Math.min(i + 1, options.length - 1));
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      setActive((i) => Math.max(i - 1, 0));
      e.preventDefault();
    } else if (e.key === "Enter") {
      if (options[active]) choose(options[active].code);
      e.preventDefault();
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showValue = mode === "select" && value && !open;

  return (
    <div ref={rootRef} className="relative">
      <div
        className={`flex items-center gap-2 rounded-xl border bg-[#0B0B14] px-3.5 transition-colors ${
          invalid ? "border-red-500/60" : open ? "border-[#E8B33D]/60" : "border-white/[0.08]"
        } ${disabled ? "opacity-50" : ""}`}
        onClick={() => {
          if (disabled) return;
          setOpen(true);
          inputRef.current?.focus();
        }}
      >
        {showValue ? <span className="text-base leading-none">{flagOf(value)}</span> : <Search size={14} className="shrink-0 text-zinc-500" />}
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          disabled={disabled}
          value={showValue ? countryName(value) : query}
          placeholder={placeholder || (mode === "add" ? "Search and add a country…" : "Search countries…")}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-white placeholder-zinc-600 outline-none"
        />
        <ChevronDown size={15} className={`shrink-0 text-zinc-500 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>

      {open && (
        <ul
          id={listId}
          ref={listRef}
          role="listbox"
          className="absolute z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border border-white/10 bg-[#141418] p-1 shadow-2xl shadow-black/60"
        >
          {options.length === 0 && <li className="px-3 py-2.5 text-sm text-zinc-500">No country matches “{query}”.</li>}
          {options.map((c, i) => {
            const selected = mode === "select" && c.code === value;
            const isPopularEdge = !query && i === POPULAR.length - 1;
            return (
              <li key={c.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  data-index={i}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(c.code)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm ${
                    i === active ? "bg-white/[0.07] text-white" : "text-zinc-300"
                  }`}
                >
                  <span className="text-base leading-none">{flagOf(c.code)}</span>
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-[10px] text-zinc-600">{c.code}</span>
                  {selected && <Check size={14} className="text-[#E8B33D]" />}
                </button>
                {isPopularEdge && <div className="mx-2 my-1 border-t border-white/[0.06]" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
