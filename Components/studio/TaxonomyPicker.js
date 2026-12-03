"use client";

import { useEffect, useState } from "react";
import { Search, Loader2 } from "lucide-react";

/**
 * Multi-select chip picker for a fixed taxonomy (genres or tags) --
 * unlike ActorPicker/DirectorPicker, this never creates new entries;
 * it just lets the distributor choose from the platform's existing
 * list, same as admin's Select::make('genres')->relationship(...).
 *
 * @param {{
 *   label: string,
 *   fetchOptions: () => Promise<{id: number, name: string}[]>,
 *   selected: {id: number, name: string}[],
 *   onChange: (next: {id: number, name: string}[]) => void,
 * }} props
 */
export default function TaxonomyPicker({ label, fetchOptions, selected, onChange }) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchOptions()
      .then((data) => {
        if (!cancelled) setOptions(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setOptions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedIds = new Set(selected.map((s) => s.id));
  const filtered = options.filter((o) => o.name.toLowerCase().includes(query.toLowerCase()));

  function toggle(option) {
    if (selectedIds.has(option.id)) {
      onChange(selected.filter((s) => s.id !== option.id));
    } else {
      onChange([...selected, option]);
    }
  }

  return (
    <div>
      <label className="block text-xs font-semibold text-zinc-200 mb-1.5">{label}</label>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {selected.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => toggle(s)}
              className="flex items-center gap-1 bg-red-950/60 border border-red-800/40 text-red-300 text-xs px-2.5 py-1 rounded-full hover:bg-red-900/60"
            >
              {s.name} <span className="text-red-400">&times;</span>
            </button>
          ))}
        </div>
      )}

      <div className="relative mb-2">
        <Search className="absolute left-2.5 top-2 text-zinc-500" size={13} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${label.toLowerCase()}...`}
          className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg py-1.5 pl-8 pr-3 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none"
        />
      </div>

      <div className="max-h-32 overflow-y-auto border border-[#272727] rounded-lg bg-[#121212] p-2">
        {loading ? (
          <div className="flex items-center gap-2 text-xs text-zinc-500 py-2 justify-center">
            <Loader2 size={12} className="animate-spin" /> Loading...
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-xs text-zinc-600 text-center py-2">No matches</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {filtered.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => toggle(o)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                  selectedIds.has(o.id)
                    ? "bg-red-600 border-red-600 text-white"
                    : "bg-[#1f1f1f] border-zinc-700 text-zinc-300 hover:bg-[#272727]"
                }`}
              >
                {o.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
