"use client";

import { X } from "lucide-react";
import CountrySelect, { countryName, flagOf } from "@/Components/studio/onboarding/CountrySelect";
import { inputCls } from "@/Components/studio/onboarding/ui";

export const MEDIA = {
  avod: "Ad-supported (AVOD)",
  svod: "Subscription (SVOD)",
};

/** Rights state (matrix) and contract status labels. */
export const RIGHTS_STATE = {
  none: { label: "No rights on file", cls: "bg-zinc-700/40 text-zinc-300" },
  draft: { label: "Draft", cls: "bg-zinc-700/40 text-zinc-300" },
  submitted: { label: "With Rukolix", cls: "bg-sky-500/15 text-sky-300" },
  changes_requested: { label: "Changes requested", cls: "bg-amber-500/15 text-amber-300" },
  rejected: { label: "Not approved", cls: "bg-red-500/15 text-red-300" },
  active: { label: "Approved", cls: "bg-emerald-500/15 text-emerald-300" },
  not_started: { label: "Approved, starts later", cls: "bg-emerald-500/10 text-emerald-200" },
  expiring: { label: "Ending soon", cls: "bg-amber-500/15 text-amber-300" },
  superseded: { label: "Replaced", cls: "bg-zinc-700/40 text-zinc-400" },
  ended: { label: "Ended", cls: "bg-red-500/15 text-red-300" },
};

export function RightsBadge({ state }) {
  const s = RIGHTS_STATE[state] || RIGHTS_STATE.none;
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${s.cls}`}>{s.label}</span>;
}

export function territoryText(mode, countries = []) {
  if (!mode || mode === "worldwide") return "Worldwide";
  const names = countries.map(countryName);
  const list = names.length > 4 ? `${names.slice(0, 4).join(", ")} +${names.length - 4}` : names.join(", ");
  return mode === "allow" ? `Only ${list || "—"}` : `Worldwide except ${list || "—"}`;
}

export function mediaText(list = []) {
  return list.length ? list.map((m) => m.toUpperCase()).join(" · ") : "—";
}

export function fmtDate(d) {
  if (!d) return null;
  return new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function windowText(starts, ends) {
  return `${fmtDate(starts) || "—"} → ${fmtDate(ends) || "no end date"}`;
}

/** Worldwide / only these / everywhere except, with a country list. */
export function TerritoryEditor({ mode, countries, onChange, disabled, error }) {
  const set = (patch) => onChange({ territory_mode: mode, territory_countries: countries, ...patch });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {[
          ["worldwide", "Worldwide"],
          ["allow", "Only these countries"],
          ["block", "Everywhere except"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            disabled={disabled}
            onClick={() => set({ territory_mode: value, territory_countries: value === "worldwide" ? [] : countries })}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              mode === value ? "border-[#E8B33D]/70 bg-[#E8B33D]/15 text-[#f3cf7a]" : "border-white/[0.08] text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {mode !== "worldwide" && (
        <>
          <CountrySelect mode="add" exclude={countries} disabled={disabled} invalid={!!error} onChange={(code) => set({ territory_countries: [...countries, code] })} />
          <div className="flex flex-wrap gap-1.5">
            {countries.map((code) => (
              <span key={code} className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-zinc-200">
                {flagOf(code)} {countryName(code)}
                {!disabled && (
                  <button type="button" aria-label={`Remove ${countryName(code)}`} onClick={() => set({ territory_countries: countries.filter((c) => c !== code) })}>
                    <X size={11} className="text-zinc-500 hover:text-zinc-200" />
                  </button>
                )}
              </span>
            ))}
            {countries.length === 0 && <span className="text-xs text-zinc-600">No countries added yet.</span>}
          </div>
        </>
      )}
      {error && <p className="text-[11px] text-red-400">{error}</p>}
    </div>
  );
}

export function DateInput(props) {
  return <input type="date" className={`${inputCls} [color-scheme:dark]`} {...props} value={props.value || ""} />;
}
