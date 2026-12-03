"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Clapperboard, CalendarClock, Ticket, Users, Sparkles, MessagesSquare, LoaderCircle, Smartphone } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

/**
 * Public landing page for a premiere share link. Reads only the safe public
 * endpoint; joining, tickets and the screening itself happen in the app.
 */
export default function PremiereShare() {
  const id = useSearchParams().get("id");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    apiFetch(`/public/premieres/${encodeURIComponent(id)}`, { auth: false })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.status === 404 ? "This premiere doesn't exist." : "Couldn't load this premiere."));
  }, [id]);

  if (!id || error) {
    return <Shell><p className="text-zinc-400">{error || "No premiere selected."}</p></Shell>;
  }
  if (!data) {
    return <Shell><LoaderCircle className="animate-spin text-zinc-500" /></Shell>;
  }

  const p = data.premiere || {};
  const c = p.content || {};
  const backdrop = c.banner_url || c.poster_url || data.thumbnail_path;
  const status =
    p.phase === "cancelled"
      ? ["Cancelled", "bg-zinc-700 text-zinc-200"]
      : data.status === "live"
        ? ["Live now", "bg-red-600 text-white"]
        : data.status === "ended"
          ? ["Ended", "bg-zinc-700 text-zinc-200"]
          : ["Upcoming", "bg-amber-400 text-black"];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09090b] text-white">
      {backdrop && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 blur-sm scale-105"
          style={{ backgroundImage: `url(${backdrop})` }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/85 to-[#09090b]/40" />

      <div className="relative mx-auto flex max-w-5xl flex-col gap-10 px-6 py-20 md:flex-row md:items-center">
        {c.poster_url && (
          // eslint-disable-next-line @next/next/no-img-element -- remote CDN poster, static export
          <img
            src={c.poster_url}
            alt=""
            className="w-48 md:w-64 shrink-0 aspect-[2/3] rounded-2xl object-cover shadow-2xl shadow-black/60 border border-white/10"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-400/15 border border-amber-400/30 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Clapperboard size={12} /> World premiere
            </span>
            <span className={`rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${status[1]}`}>{status[0]}</span>
          </div>

          <h1 className="mt-4 text-3xl md:text-5xl font-semibold tracking-tight">{data.title}</h1>
          {c.series_title && (
            <p className="mt-2 text-zinc-300">
              {c.series_title} · Season {c.season}, Episode {c.episode_number}
            </p>
          )}
          {data.distributor?.company_name && <p className="mt-1 text-sm text-zinc-400">Presented by {data.distributor.company_name}</p>}
          {(data.description || c.description) && (
            <p className="mt-5 max-w-2xl text-zinc-300 leading-relaxed">{data.description || c.description}</p>
          )}

          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            {data.scheduled_at && data.status === "scheduled" && (
              <Pill icon={CalendarClock}>
                {new Date(data.scheduled_at).toLocaleString([], { dateStyle: "full", timeStyle: "short" })}
              </Pill>
            )}
            <Pill icon={p.access === "paid" ? Ticket : Users}>
              {p.access === "paid"
                ? `Ticket ${Number(p.ticket_price).toLocaleString()} · subscription required`
                : "Free for Rukolix subscribers"}
            </Pill>
            {p.red_carpet && <Pill icon={Sparkles}>Red-carpet preshow</Pill>}
            {p.post_qa && <Pill icon={MessagesSquare}>Live Q&amp;A after</Pill>}
            {c.maturity_rating && <Pill>{c.maturity_rating}</Pill>}
          </div>

          {p.phase !== "cancelled" && data.status !== "ended" && (
            <div className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4">
              <Smartphone className="text-amber-300" />
              <div>
                <p className="font-semibold">Watch in the Rukolix app</p>
                <p className="text-sm text-zinc-400">
                  Open Rukolix → Live to {p.access === "paid" ? "get your ticket, " : ""}set a reminder and join when it starts.
                </p>
                <a
                  href={`rukolix://live?id=${encodeURIComponent(id)}`}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-1.5 text-sm font-semibold text-black hover:bg-amber-300"
                >
                  Open in the Rukolix app
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function Shell({ children }) {
  return <main className="min-h-screen grid place-items-center bg-[#09090b] px-6 text-center">{children}</main>;
}

function Pill({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] border border-white/10 px-3.5 py-1.5 text-zinc-200">
      {Icon && <Icon size={14} className="text-zinc-400" />}
      {children}
    </span>
  );
}
