"use client";

import { useEffect, useState } from "react";
import { Film, Tv, Search, LoaderCircle, Check, Ticket, Users, Sparkles, MessagesSquare, Lock } from "lucide-react";
import { listPremiereContent } from "@/lib/api/distributorLive";

/**
 * Premiere settings for the "new stream" form: which title, who gets in,
 * and how the event runs. Controlled -- the parent owns `value`.
 *
 * value: { content: summary|null, access, ticket_price, red_carpet,
 *          preshow_minutes, post_qa, qa_minutes }
 */
export const emptyPremiere = {
  content: null,
  access: "free",
  ticket_price: "",
  red_carpet: true,
  preshow_minutes: 15,
  post_qa: true,
  qa_minutes: 20,
};

export default function PremiereFields({ value, onChange }) {
  const set = (patch) => onChange({ ...value, ...patch });

  return (
    <div className="mt-5 space-y-5 rounded-2xl border border-amber-500/15 bg-gradient-to-br from-amber-500/[0.06] to-transparent p-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid place-items-center w-9 h-9 rounded-xl bg-amber-500/15 text-amber-300">
          <Sparkles size={17} />
        </span>
        <div>
          <p className="text-sm font-semibold text-white">Movie / TV premiere</p>
          <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">
            Screen one of your titles to a live audience, with a red-carpet preshow and a Q&amp;A after. The title stays
            unpublished: premiering never publishes it. You decide that after the event.
          </p>
        </div>
      </div>

      <ContentPicker selected={value.content} onSelect={(content) => set({ content })} />
      {value.content?.already_public && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 leading-relaxed">
          {value.content.type === "episode"
            ? "This series is already published, so this episode may already be available in the catalogue. A premiere can't make it exclusive."
            : "This title is already published, so subscribers can already watch it in the catalogue. A premiere can't make it exclusive."}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <span className="text-xs font-medium text-zinc-400">Who can watch</span>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {[
              ["free", "Subscribers", "Any active subscriber", Users],
              ["paid", "Ticketed", "Subscription + ticket", Ticket],
            ].map(([key, label, sub, Icon]) => (
              <button
                type="button"
                key={key}
                onClick={() => set({ access: key })}
                className={`text-left rounded-xl border px-3.5 py-3 transition-colors ${
                  value.access === key
                    ? "border-amber-400/60 bg-amber-500/10"
                    : "border-white/[0.08] bg-black/30 hover:border-white/20"
                }`}
              >
                <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Icon size={14} className={value.access === key ? "text-amber-300" : "text-zinc-500"} /> {label}
                </span>
                <span className="mt-0.5 block text-[11px] text-zinc-500">{sub}</span>
              </button>
            ))}
          </div>
        </div>

        {value.access === "paid" ? (
          <label className="block">
            <span className="text-xs font-medium text-zinc-400">Ticket price (wallet balance)</span>
            <input
              type="number"
              min={1}
              step="0.01"
              value={value.ticket_price}
              onChange={(e) => set({ ticket_price: e.target.value })}
              placeholder="e.g. 1500"
              className={inputCls}
            />
            <span className="mt-1 block text-[11px] text-zinc-600">
              Ticket earnings are tracked separately from gifts and tips. Price is locked once the first ticket sells.
            </span>
          </label>
        ) : (
          <p className="self-end pb-2 text-xs text-zinc-500 leading-relaxed">
            <Lock size={11} className="inline -mt-0.5 mr-1" />
            Only viewers with an active subscription can enter. Guests you invite always get in free.
          </p>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <ToggleWithMinutes
          icon={Sparkles}
          label="Red-carpet preshow"
          sub="You on camera before the screening starts"
          on={value.red_carpet}
          minutes={value.preshow_minutes}
          onToggle={(v) => set({ red_carpet: v })}
          onMinutes={(m) => set({ preshow_minutes: m })}
        />
        <ToggleWithMinutes
          icon={MessagesSquare}
          label="Q&A after the screening"
          sub="Back to your camera with cast & crew"
          on={value.post_qa}
          minutes={value.qa_minutes}
          onToggle={(v) => set({ post_qa: v })}
          onMinutes={(m) => set({ qa_minutes: m })}
        />
      </div>
    </div>
  );
}

/** Validate before submit; returns an error message or null. */
export function premiereError(value) {
  if (!value.content) return "Pick the movie or episode to premiere.";
  if (value.access === "paid" && !(Number(value.ticket_price) >= 1)) return "Set a ticket price of at least 1.";
  return null;
}

/** Shape the backend's store() expects. */
export function premierePayload(value) {
  return {
    event_type: "premiere",
    content_type: value.content.type,
    content_id: value.content.id,
    access: value.access,
    ticket_price: value.access === "paid" ? Number(value.ticket_price) : null,
    red_carpet: value.red_carpet,
    preshow_minutes: value.red_carpet ? Number(value.preshow_minutes) || 0 : null,
    post_qa: value.post_qa,
    qa_minutes: value.post_qa ? Number(value.qa_minutes) || 0 : null,
  };
}

function ContentPicker({ selected, onSelect }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    listPremiereContent()
      .then((res) => setItems([...(res.data?.movies || []), ...(res.data?.episodes || [])]))
      .catch((err) => setError(err.message));
  }, []);

  const q = query.trim().toLowerCase();
  const shown = (items || []).filter(
    (c) => !q || c.title?.toLowerCase().includes(q) || c.series_title?.toLowerCase().includes(q),
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-zinc-400">Title to premiere</span>
        {items && items.length > 6 && (
          <span className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your titles"
              className="w-52 rounded-lg bg-black/40 border border-white/[0.08] pl-8 pr-3 py-1.5 text-xs text-white outline-none focus:border-amber-500/50"
            />
          </span>
        )}
      </div>

      {error && <p className="mt-2 text-sm text-amber-400">{error}</p>}
      {!items && !error && (
        <div className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
          <LoaderCircle size={14} className="animate-spin" /> Loading your titles…
        </div>
      )}
      {items && items.length === 0 && (
        <p className="mt-2 rounded-xl border border-dashed border-white/[0.08] px-4 py-5 text-center text-xs text-zinc-500">
          No titles ready yet. Upload a movie or episode (video finished processing) and it shows up here. Unpublished
          and in-review titles are fine.
        </p>
      )}

      {shown.length > 0 && (
        <div className="mt-2 flex gap-3 overflow-x-auto pb-2 snap-x">
          {shown.map((c) => {
            const active = selected && selected.type === c.type && selected.id === c.id;
            return (
              <button
                type="button"
                key={`${c.type}-${c.id}`}
                onClick={() => onSelect(c)}
                className={`snap-start shrink-0 w-32 text-left rounded-xl overflow-hidden border transition-all ${
                  active ? "border-amber-400 ring-2 ring-amber-400/30" : "border-white/[0.06] hover:border-white/25"
                }`}
              >
                <div className="relative aspect-[2/3] bg-zinc-900">
                  {c.poster_url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- remote CDN posters, static export
                    <img src={c.poster_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-zinc-700">
                      {c.type === "movie" ? <Film size={28} /> : <Tv size={28} />}
                    </span>
                  )}
                  {active && (
                    <span className="absolute top-1.5 right-1.5 grid place-items-center w-6 h-6 rounded-full bg-amber-400 text-black">
                      <Check size={14} strokeWidth={3} />
                    </span>
                  )}
                  <span className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-zinc-200">
                    {statusLabel(c.content_status)}
                  </span>
                </div>
                <div className="p-2 bg-[#101012]">
                  <p className="text-xs font-semibold text-white line-clamp-1">{c.title}</p>
                  <p className="text-[10px] text-zinc-500 line-clamp-1">
                    {c.type === "episode" ? `${c.series_title || "Series"} · S${c.season}E${c.episode_number}` : "Movie"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ToggleWithMinutes({ icon: Icon, label, sub, on, minutes, onToggle, onMinutes }) {
  return (
    <div className={`rounded-xl border px-3.5 py-3 ${on ? "border-white/[0.1] bg-black/30" : "border-white/[0.05] bg-black/10"}`}>
      <label className="flex items-center gap-3 cursor-pointer select-none">
        <span className={`relative shrink-0 w-9 h-5 rounded-full transition-colors ${on ? "bg-amber-500" : "bg-zinc-700"}`}>
          <input type="checkbox" className="sr-only" checked={on} onChange={(e) => onToggle(e.target.checked)} />
          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 text-sm text-white"><Icon size={13} className="text-zinc-400" /> {label}</span>
          <span className="block text-[11px] text-zinc-500">{sub}</span>
        </span>
      </label>
      {on && (
        <label className="mt-2.5 flex items-center gap-2 text-xs text-zinc-400">
          About
          <input
            type="number"
            min={0}
            max={240}
            value={minutes ?? ""}
            onChange={(e) => onMinutes(e.target.value)}
            className="w-16 rounded-lg bg-black/40 border border-white/[0.08] px-2 py-1 text-white outline-none focus:border-amber-500/50"
          />
          minutes <span className="text-zinc-600">(shown to viewers; you control the timing)</span>
        </label>
      )}
    </div>
  );
}

function statusLabel(status) {
  return (
    {
      draft: "Draft",
      pending_review: "In review",
      scheduled: "Scheduled",
      published: "Published",
    }[status] || status || "—"
  );
}

const inputCls =
  "mt-1.5 w-full rounded-xl bg-black/40 border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-amber-500/60 transition-colors";
