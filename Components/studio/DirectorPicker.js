"use client";

import { useEffect, useRef, useState } from "react";
import { searchDirectors } from "@/lib/api/distributorDirectors";

/**
 * Free-text input with a suggestions dropdown. Selecting a suggestion
 * sets director_id (reuses the existing director); typing a name that
 * doesn't match anything sends director_name instead, and the backend
 * creates the director on save (Director is a simple lookup table, not
 * something a distributor manages as its own entity).
 */
export default function DirectorPicker({ value, onChange }) {
  const [query, setQuery] = useState(value?.name || "");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing local text state when the parent-selected director changes (e.g. Content Details prefilling from loaded data).
    setQuery(value?.name || "");
  }, [value?.id]);

  function handleInput(e) {
    const text = e.target.value;
    setQuery(text);
    // Typing invalidates any previously selected id -- becomes free text
    // (director_name) until the person picks a suggestion again.
    onChange({ id: null, name: text });

    clearTimeout(debounceRef.current);
    if (!text.trim()) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchDirectors(text);
        setSuggestions(results);
        setOpen(true);
      } catch {
        setSuggestions([]);
      }
    }, 250);
  }

  function pick(director) {
    setQuery(director.name);
    onChange({ id: director.id, name: director.name });
    setOpen(false);
  }

  return (
    <div className="relative">
      <input
        value={query}
        onChange={handleInput}
        onFocus={() => suggestions.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Search or type a new director"
        className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
      />
      {open && suggestions.length > 0 && (
        <div className="absolute z-20 mt-1 w-full bg-[#1f1f1f] border border-[#3f3f3f] rounded-lg shadow-xl max-h-40 overflow-y-auto">
          {suggestions.map((d) => (
            <button
              type="button"
              key={d.id}
              onMouseDown={() => pick(d)}
              className="w-full text-left px-3 py-2 text-sm text-zinc-200 hover:bg-[#272727]"
            >
              {d.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
