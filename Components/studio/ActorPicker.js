"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { searchActors } from "@/lib/api/distributorActors";

/**
 * Multi-select actor picker. `value` is an array of { id, name } --
 * id is null for a freshly-typed name not yet matched to an existing
 * actor. Selected actors render as removable chips; the input below
 * searches existing actors (typeahead) or, on Enter/comma with no
 * match, adds the typed text as a new free-text entry (director_name-
 * style -- the backend creates the actor row on save).
 */
export default function ActorPicker({ value, onChange }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (!query.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing stale suggestions when the search box empties, not syncing from an external system.
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchActors(query);
        const selectedIds = new Set(value.filter((a) => a.id).map((a) => a.id));
        setSuggestions(results.filter((a) => !selectedIds.has(a.id)));
        setOpen(true);
      } catch {
        setSuggestions([]);
      }
    }, 250);
  }, [query, value]);

  function addActor(actor) {
    if (value.some((a) => (a.id && a.id === actor.id) || (!a.id && a.name === actor.name))) return;
    onChange([...value, actor]);
    setQuery("");
    setSuggestions([]);
    setOpen(false);
  }

  function removeActor(index) {
    onChange(value.filter((_, i) => i !== index));
  }

  function handleKeyDown(e) {
    if ((e.key === "Enter" || e.key === ",") && query.trim()) {
      e.preventDefault();
      addActor({ id: null, name: query.trim() });
    }
  }

  return (
    <div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {value.map((actor, i) => (
            <span
              key={actor.id ?? `new-${actor.name}-${i}`}
              className="flex items-center gap-1 bg-[#272727] text-zinc-200 text-xs rounded-full pl-2.5 pr-1.5 py-1"
            >
              {actor.name}
              <button type="button" onClick={() => removeActor(i)} className="hover:text-red-400">
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="relative">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search or type a name, press Enter to add"
          className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
        />
        {open && suggestions.length > 0 && (
          <div className="absolute z-20 mt-1 w-full bg-[#1f1f1f] border border-[#3f3f3f] rounded-lg shadow-xl max-h-40 overflow-y-auto">
            {suggestions.map((a) => (
              <button
                type="button"
                key={a.id}
                onMouseDown={() => addActor(a)}
                className="w-full text-left px-3 py-2 text-sm text-zinc-200 hover:bg-[#272727]"
              >
                {a.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
