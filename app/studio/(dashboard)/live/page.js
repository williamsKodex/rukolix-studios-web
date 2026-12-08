"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Radio,
  CalendarClock,
  Disc,
  Eye,
  TrendingUp,
  LoaderCircle,
  CirclePlay,
  ChevronRight,
  Sparkles,
  Clock,
  Zap,
  Clapperboard,
  Ticket,
  Share2,
  XCircle,
} from "lucide-react";
import { listLiveStreams, createLiveStream, cancelPremiere } from "@/lib/api/distributorLive";
import PremiereFields, { emptyPremiere, premiereError, premierePayload } from "@/Components/studio/live/PremiereFields";

export default function StudioLivePage() {
  const router = useRouter();
  const [streams, setStreams] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    listLiveStreams()
      .then((res) => setStreams(res.data || []))
      .catch((err) => setLoadError(err.message));
  }, []);

  const live = (streams || []).filter((s) => s.status === "live");
  const upcoming = (streams || [])
    .filter((s) => s.status === "scheduled")
    .sort((a, b) => new Date(a.scheduled_at || a.created_at) - new Date(b.scheduled_at || b.created_at));
  const past = (streams || []).filter((s) => s.status === "ended");

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-16">
      <header className="relative overflow-hidden rounded-3xl border border-white/[0.06] bg-[#141416] px-8 py-9">
        <div className="pointer-events-none absolute -top-24 -right-16 w-96 h-96 rounded-full bg-red-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 w-80 h-80 rounded-full bg-rose-500/10 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/15 border border-red-500/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-red-300">
            <Radio size={12} /> Rukolix Live
          </span>
          <h1 className="mt-4 text-3xl md:text-4xl font-semibold text-white tracking-tight">Go live to your audience</h1>
          <p className="mt-2 max-w-xl text-sm md:text-base text-zinc-400 leading-relaxed">
            Broadcast from your browser or the Rukolix app. Chat, Q&amp;A, polls, gifts and on-stage guests all work the same
            wherever you host from.
          </p>
        </div>
      </header>

      <CreateStream onCreated={(stream, now) => {
        if (now) router.push(`/studio/live/console?id=${stream.id}`);
        else setStreams((prev) => [stream, ...(prev || [])]);
      }} />

      {loadError && <p className="text-sm text-amber-400">{loadError}</p>}
      {!streams && !loadError && (
        <div className="flex justify-center py-10 text-zinc-500">
          <LoaderCircle className="animate-spin" />
        </div>
      )}

      {live.length > 0 && (
        <Section title="Live now" count={live.length}>
          <div className="grid gap-3 md:grid-cols-2">
            {live.map((s) => (
              <Link
                key={s.id}
                href={`/studio/live/console?id=${s.id}`}
                className="group relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-br from-red-950/60 to-[#141416] p-5 hover:border-red-500/60 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> LIVE
                  </span>
                  <span className="text-xs text-zinc-400">since {fmtTime(s.started_at)}</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-white">{s.title}</h3>
                <div className="mt-4 flex items-center gap-4 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5"><Eye size={13} /> {s.viewer_count} watching</span>
                  <span className="inline-flex items-center gap-1.5"><TrendingUp size={13} /> {s.peak_viewer_count} peak</span>
                </div>
                <span className="absolute right-5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-sm font-semibold text-red-300 group-hover:translate-x-0.5 transition-transform">
                  Open console <ChevronRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {streams && (
        <Section title="Upcoming" count={upcoming.length}>
          {upcoming.length === 0 ? (
            <EmptyRow text="Nothing scheduled. Schedule a stream above and viewers get a countdown and a reminder." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((s) => (
                <div
                  key={s.id}
                  className={`flex flex-col rounded-2xl border p-5 ${
                    s.premiere ? "border-amber-500/20 bg-gradient-to-br from-amber-950/30 to-[#141416]" : "border-white/[0.06] bg-[#141416]"
                  }`}
                >
                  {s.premiere && <PremiereBadge stream={s} />}
                  <div className="flex items-center gap-2 text-xs text-sky-300">
                    <CalendarClock size={14} />
                    {s.scheduled_at ? fmtDateTime(s.scheduled_at) : "Not scheduled — ready when you are"}
                  </div>
                  <h3 className="mt-2.5 font-semibold text-white leading-snug">{s.title}</h3>
                  {s.description && <p className="mt-1 text-xs text-zinc-500 line-clamp-2">{s.description}</p>}
                  {s.scheduled_at && <Countdown to={s.scheduled_at} />}
                  <div className="mt-auto pt-4 flex items-center gap-2">
                    {s.record_enabled && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                        <Disc size={12} /> Recording
                      </span>
                    )}
                    {s.premiere && (
                      <PremiereActions
                        stream={s}
                        onCancelled={(updated) => setStreams((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))}
                      />
                    )}
                    <Link
                      href={`/studio/live/console?id=${s.id}`}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-500 px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      <Radio size={13} /> {s.premiere ? "Start premiere" : "Go live"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>
      )}

      {streams && (
        <Section title="Past streams" count={past.length}>
          {past.length === 0 ? (
            <EmptyRow text="Your finished streams and their replays will show up here." />
          ) : (
            <div className="rounded-2xl border border-white/[0.06] bg-[#141416] divide-y divide-white/[0.05]">
              {past.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-white truncate">
                      {s.premiere && (
                        <span className="mr-2 inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 align-middle text-[10px] font-semibold uppercase text-amber-300">
                          <Clapperboard size={10} /> {s.premiere.phase === "cancelled" ? "Cancelled premiere" : "Premiere"}
                        </span>
                      )}
                      {s.title}
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {fmtDateTime(s.started_at || s.created_at)}
                      {s.started_at && s.ended_at && ` · ${durationBetween(s.started_at, s.ended_at)}`}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                    <TrendingUp size={13} /> {s.peak_viewer_count} peak
                  </span>
                  <RecordingBadge stream={s} />
                  <Link
                    href={`/studio/live/console?id=${s.id}`}
                    className="rounded-lg bg-white/[0.05] hover:bg-white/[0.1] px-3 py-1.5 text-xs text-zinc-200"
                  >
                    Summary
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Section>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function CreateStream({ onCreated }) {
  const [mode, setMode] = useState("now"); // now | schedule
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [when, setWhen] = useState("");
  const [record, setRecord] = useState(true);
  const [kind, setKind] = useState("live"); // live | premiere
  const [premiere, setPremiere] = useState(emptyPremiere);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // Earliest schedulable time, fixed when the form mounts (the backend
  // also enforces scheduled_at > now).
  const [minWhen] = useState(() => toLocalInput(new Date(Date.now() + 5 * 60 * 1000)));

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) return setError("Give your stream a title.");
    if (mode === "schedule" && !when) return setError("Pick a date and time.");
    if (kind === "premiere") {
      const problem = premiereError(premiere);
      if (problem) return setError(problem);
    }

    setBusy(true);
    try {
      const res = await createLiveStream({
        title: title.trim(),
        description: description.trim() || null,
        scheduled_at: mode === "schedule" ? new Date(when).toISOString() : null,
        record,
        ...(kind === "premiere" ? premierePayload(premiere) : {}),
      });
      onCreated(res.data, mode === "now");
      if (mode === "schedule") {
        setTitle("");
        setDescription("");
        setWhen("");
        setPremiere(emptyPremiere);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-3xl border border-white/[0.06] bg-[#141416] p-6 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-black/40 p-1 border border-white/[0.06]">
          {[
            ["live", "Live stream", Radio],
            ["premiere", "Movie/TV premiere", Clapperboard],
          ].map(([key, label, Icon]) => (
            <button
              type="button"
              key={key}
              onClick={() => setKind(key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm transition-colors ${
                kind === key
                  ? key === "premiere"
                    ? "bg-amber-400 text-black font-semibold"
                    : "bg-red-600 text-white font-semibold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>
        <div className="inline-flex rounded-xl bg-black/40 p-1 border border-white/[0.06]">
          {[
            ["now", "Go live now", Zap],
            ["schedule", "Schedule", CalendarClock],
          ].map(([key, label, Icon]) => (
            <button
              type="button"
              key={key}
              onClick={() => setMode(key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm transition-colors ${
                mode === key ? "bg-white text-black font-semibold" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Field label="Title">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={255}
            placeholder={kind === "premiere" ? "e.g. World premiere: The Hidden Fight" : "e.g. Behind the scenes of our new release"}
            className={inputCls}
          />
        </Field>
        {mode === "schedule" ? (
          <Field label="Starts at" hint="Viewers see a countdown and can set a reminder.">
            <input type="datetime-local" value={when} min={minWhen} onChange={(e) => setWhen(e.target.value)} className={`${inputCls} [color-scheme:dark]`} />
          </Field>
        ) : (
          <div className="hidden md:flex items-end">
            <p className="text-xs text-zinc-500 leading-relaxed pb-2.5">
              <Sparkles size={12} className="inline mr-1 -mt-0.5 text-red-400" />
              You&apos;ll get a camera preview and a mic check before anything goes out.
            </p>
          </div>
        )}
        <Field label="Description (optional)" className="md:col-span-2">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
            rows={2}
            placeholder="What's this stream about?"
            className={`${inputCls} resize-none`}
          />
        </Field>
      </div>

      {kind === "premiere" && (
        <PremiereFields
          value={premiere}
          onChange={(next) => {
            if (next.content && next.content !== premiere.content && !title.trim()) {
              setTitle(`Premiere: ${next.content.series_title ? `${next.content.series_title} — ` : ""}${next.content.title}`);
            }
            setPremiere(next);
          }}
        />
      )}

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <label className="inline-flex items-center gap-3 cursor-pointer select-none">
          <span className={`relative w-10 h-6 rounded-full transition-colors ${record ? "bg-red-600" : "bg-zinc-700"}`}>
            <input type="checkbox" className="sr-only" checked={record} onChange={(e) => setRecord(e.target.checked)} />
            <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${record ? "left-5" : "left-1"}`} />
          </span>
          <span className="text-sm text-zinc-300">
            Record a replay <span className="text-zinc-500">— viewers can watch it after</span>
          </span>
        </label>

        <div className="flex-1" />
        {error && <p className="text-sm text-amber-400">{error}</p>}
        <button
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 disabled:opacity-60 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-900/30"
        >
          {busy ? <LoaderCircle size={16} className="animate-spin" /> : mode === "now" ? <CirclePlay size={16} /> : <CalendarClock size={16} />}
          {mode === "now" ? "Set up & preview" : kind === "premiere" ? "Schedule premiere" : "Schedule stream"}
        </button>
      </div>
    </form>
  );
}

function PremiereBadge({ stream }) {
  const p = stream.premiere;
  return (
    <div className="mb-2 flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1 rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
        <Clapperboard size={11} /> Premiere
      </span>
      <span className="inline-flex items-center gap-1 text-[11px] text-amber-200/80">
        {p.access === "paid" ? (
          <>
            <Ticket size={11} /> {Number(p.ticket_price).toLocaleString()} · {p.tickets_sold} sold
          </>
        ) : (
          "Subscribers"
        )}
      </span>
    </div>
  );
}

function PremiereActions({ stream, onCancelled }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const p = stream.premiere;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(p.share_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy the premiere link", p.share_url);
    }
  };

  const cancel = async () => {
    const sold = p.tickets_sold || 0;
    const msg = sold
      ? `Cancel this premiere? ${sold} ticket${sold === 1 ? "" : "s"} will be refunded to buyers' wallets automatically.`
      : "Cancel this premiere?";
    if (!window.confirm(msg)) return;
    setBusy(true);
    try {
      const res = await cancelPremiere(stream.id);
      onCancelled(res.data);
      if (res.clawback_pending) {
        window.alert(
          `Buyers were refunded. ${res.clawback_pending} ticket earning(s) couldn't be taken back from your wallet and were flagged for the Rukolix team.`,
        );
      }
    } catch (err) {
      window.alert(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" onClick={share} title="Copy share link" className="rounded-lg p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-white">
        {copied ? <span className="text-[11px] text-emerald-300">Copied</span> : <Share2 size={14} />}
      </button>
      <button type="button" disabled={busy} onClick={cancel} title="Cancel premiere" className="rounded-lg p-2 text-zinc-400 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50">
        {busy ? <LoaderCircle size={14} className="animate-spin" /> : <XCircle size={14} />}
      </button>
    </>
  );
}

const inputCls =
  "w-full rounded-xl bg-black/40 border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-red-600/60 transition-colors";

function Field({ label, hint, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-xs font-medium text-zinc-400">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1 block text-[11px] text-zinc-600">{hint}</span>}
    </label>
  );
}

function Section({ title, count, children }) {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-300">
        {title}
        <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] text-zinc-500">{count}</span>
      </h2>
      {children}
    </section>
  );
}

function EmptyRow({ text }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/[0.08] px-5 py-8 text-center text-sm text-zinc-500">{text}</div>
  );
}

function RecordingBadge({ stream }) {
  const [open, setOpen] = useState(false);
  if (!stream.record_enabled) return null;
  const map = {
    ready: ["Replay ready", "text-emerald-300 bg-emerald-500/10"],
    processing: ["Processing replay", "text-sky-300 bg-sky-500/10"],
    recording: ["Finalizing", "text-sky-300 bg-sky-500/10"],
    failed: ["Recording failed", "text-red-300 bg-red-500/10"],
  };
  const [label, cls] = map[stream.recording_status] || ["No recording", "text-zinc-400 bg-white/[0.05]"];
  const badge = (
    <span
      title={stream.recording_status === "failed" ? stream.recording_error || undefined : undefined}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] ${cls}`}
    >
      <Disc size={11} /> {label}
    </span>
  );
  if (stream.recording_status === "ready" && stream.recording_url) {
    return (
      <>
        <button type="button" onClick={() => setOpen(true)} className="hover:opacity-80">
          {badge}
        </button>
        {open && <ReplayModal stream={stream} onClose={() => setOpen(false)} />}
      </>
    );
  }
  if (stream.recording_status === "failed" && stream.recording_error) {
    return (
      <span className="inline-flex flex-col items-start gap-1">
        {badge}
        <span className="max-w-xs text-[11px] text-red-300/80">{stream.recording_error}</span>
      </span>
    );
  }
  return badge;
}

// Replays are Bunny Stream HLS links -- most desktop browsers need hls.js.
function ReplayModal({ stream, onClose }) {
  const videoRef = useRef(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    const video = videoRef.current;
    const url = stream.recording_url;
    if (!video || !url) return;
    let hls;
    const isHls = /\.m3u8(\?|$)/i.test(url);
    if (isHls && !video.canPlayType("application/vnd.apple.mpegurl")) {
      import("hls.js").then(({ default: Hls }) => {
        if (!Hls.isSupported()) return setError("This browser can't play the replay.");
        hls = new Hls();
        hls.on(Hls.Events.ERROR, (_e, data) => {
          if (data.fatal) setError("The replay couldn't be loaded.");
        });
        hls.loadSource(url);
        hls.attachMedia(video);
      });
    } else {
      video.src = url;
    }
    return () => {
      if (hls) hls.destroy();
    };
  }, [stream.recording_url]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="w-full max-w-3xl rounded-2xl bg-zinc-950 p-3" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="truncate text-sm text-white">{stream.title}</p>
          <button type="button" onClick={onClose} className="text-sm text-zinc-400 hover:text-white">
            Close
          </button>
        </div>
        {error ? (
          <p className="py-10 text-center text-sm text-red-300">{error}</p>
        ) : (
          <video ref={videoRef} controls autoPlay playsInline className="aspect-video w-full rounded-xl bg-black" />
        )}
      </div>
    </div>
  );
}

function Countdown({ to }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  const ms = new Date(to).getTime() - now;
  if (ms <= 0) {
    return <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-amber-300"><Clock size={12} /> Starting time has passed — viewers are waiting</p>;
  }
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return (
    <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-zinc-400">
      <Clock size={12} /> in {d ? `${d}d ` : ""}{h ? `${h}h ` : ""}{m}m
    </p>
  );
}

/* ------------------------------------------------------------------ */

function fmtTime(iso) {
  return iso ? new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
}

function fmtDateTime(iso) {
  return iso ? new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "";
}

function durationBetween(a, b) {
  const mins = Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000));
  return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
}

function toLocalInput(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
