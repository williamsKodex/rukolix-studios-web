"use client";

import { useState, useRef, useEffect } from "react";
import { useCurrency } from "@/context/CurrencyContext";

/**
 * Lets an anonymous site visitor pick which currency prices on the
 * public site (e.g. PlanSelector) are shown in. Purely local -- see
 * CurrencyContext for how the pick is persisted (localStorage) and,
 * for a logged-in distributor, how Studio > Settings overrides it.
 */
export default function CurrencySwitcher({ className = "" }) {
  const { currencies, currencyCode, setCurrency, loading } = useCurrency();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  if (loading || currencies.length <= 1) return null;

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-white/80 transition-colors hover:border-white/40 hover:text-white"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {currencyCode}
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 mt-2 max-h-64 w-44 overflow-y-auto rounded-xl border border-white/10 bg-black/90 backdrop-blur-xl py-1.5 shadow-2xl z-50"
        >
          {currencies.map((c) => (
            <li key={c.code}>
              <button
                type="button"
                onClick={() => {
                  setCurrency(c.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs transition-colors ${
                  c.code === currencyCode
                    ? "text-white font-semibold"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <span>
                  {c.code} <span className="text-white/40">— {c.name}</span>
                </span>
                <span className="text-white/40">{c.symbol}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
