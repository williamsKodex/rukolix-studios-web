"use client";

import { useEffect, useRef, useState } from "react";
import {
  Clapperboard,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Square,
  Volume2,
  VolumeX,
  LoaderCircle,
  Ticket,
  UserPlus,
  X,
  Send,
  Clock,
  CircleCheck,
  ShieldAlert,
  Coins,
  Timer,
  Share2,
} from "lucide-react";
import {
  getPremiereSource,
  premierePositionNow,
  listGuests,
  inviteGuest,
  revokeGuest,
  decidePremierePublication,
} from "@/lib/api/distributorLive";

const PHASES = [
  ["preshow", "Red carpet"],
  ["screening", "Screening"],
  ["qa", "Q&A"],
  ["completed", "Done"],
];

/* ------------------------------------------------------------------ */
/* Live: phase + playback control                                      */
/* ------------------------------------------------------------------ */

export function PremiereControlBar({ streamId, stream, control, isLive }) {
  const state = control.state;
  const phase = state?.phase || stream.premiere?.phase || "preshow";
  const playing = state?.playback_state === "playing";
  const [duration, setDuration] = useState(null);
  const position = usePosition(state, control.clockOffset);
  const [scrub, setScrub] = useState(null); // position being dragged to
  const commitScrub = () => {
    if (scrub === null) return;
    control.seek(scrub);
    setScrub(null);
  };
  const max = Math.max(duration || 0, position + 1);

  const jump = (delta) => control.seek(Math.max(0, position + delta));

  return (
    <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-950/40 via-[#141416] to-[#141416] p-3.5 space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
          <Clapperboard size={11} /> Premiere
        </span>
        <PhaseStepper phase={phase} postQa={state?.post_qa ?? stream.premiere?.post_qa} />
        <div className="flex-1" />
        {control.error && <span className="text-xs text-amber-300">{control.error}</span>}
      </div>

      {!isLive ? (
        <p className="text-xs text-zinc-400">
          Go live to open the red carpet. Start the screening whenever you&apos;re ready — every viewer&apos;s player
          follows your controls.
        </p>
      ) : phase === "preshow" ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-zinc-300 flex-1 min-w-[220px]">
            You&apos;re on the red carpet. When you start the screening, viewers switch from your camera to the film. Your camera stays in a corner, but viewers don&apos;t hear your mic (or your guests&apos;) until the screening ends.
          </p>
          <BigButton onClick={() => control.play(0)} busy={control.busy === "play"} icon={Play}>
            Start screening
          </BigButton>
        </div>
      ) : phase === "screening" ? (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="w-14 text-right text-xs tabular-nums text-zinc-300">{fmtClock(scrub ?? position)}</span>
            <input
              type="range"
              min={0}
              max={max}
              step={1}
              value={Math.min(scrub ?? position, max)}
              onChange={(e) => setScrub(Number(e.target.value))}
              onPointerUp={commitScrub}
              onKeyUp={commitScrub}
              className="flex-1 accent-amber-400"
              aria-label="Seek the screening for everyone"
            />
            <span className="w-14 text-xs tabular-nums text-zinc-500">{duration ? fmtClock(duration) : "--:--"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <IconBtn onClick={() => jump(-10)} icon={RotateCcw} label="Back 10s" disabled={!!control.busy} />
            {playing ? (
              <BigButton onClick={control.pause} busy={control.busy === "pause"} icon={Pause} tone="neutral">
                Pause for everyone
              </BigButton>
            ) : (
              <BigButton onClick={() => control.play()} busy={control.busy === "play"} icon={Play}>
                Resume
              </BigButton>
            )}
            <IconBtn onClick={() => jump(10)} icon={RotateCw} label="Forward 10s" disabled={!!control.busy} />
            <div className="flex-1" />
            <button
              onClick={() => {
                if (window.confirm("End the screening for everyone and come back on camera?")) control.endScreening();
              }}
              disabled={!!control.busy}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2 text-xs font-semibold text-zinc-200 disabled:opacity-50"
            >
              {control.busy === "end_screening" ? <LoaderCircle size={14} className="animate-spin" /> : <Square size={13} />}
              End screening
            </button>
          </div>
          <ScreeningMonitor streamId={streamId} state={state} clockOffset={control.clockOffset} onDuration={setDuration} />
        </div>
      ) : (
        <p className="text-sm text-zinc-300">
          {state?.post_qa
            ? "Screening finished — you're back on camera for the Q&A. Bring cast & crew on stage from the Speakers tab. End the stream when you're done."
            : "Screening finished. End the stream when you're ready."}
        </p>
      )}
    </div>
  );
}

function PhaseStepper({ phase, postQa }) {
  const steps = PHASES.filter(([key]) => key !== "qa" || postQa !== false);
  const current = steps.findIndex(([key]) => key === phase);
  return (
    <ol className="flex items-center gap-1.5 text-[11px]">
      {steps.map(([key, label], i) => (
        <li key={key} className="flex items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-1 font-medium ${
              i === current
                ? "bg-amber-400 text-black"
                : i < current
                  ? "bg-amber-500/15 text-amber-200"
                  : "bg-white/[0.05] text-zinc-500"
            }`}
          >
            {label}
          </span>
          {i < steps.length - 1 && <span className="w-3 h-px bg-white/15" />}
        </li>
      ))}
    </ol>
  );
}

function usePosition(state, clockOffset) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (state?.playback_state !== "playing") return;
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [state?.playback_state]);
  return premierePositionNow(state, clockOffset);
}

/**
 * hls.js EME settings from the backend's DRM descriptor (DrmPlaybackConfig).
 * Headers the browser forbids scripts to set (Referer) are left to the
 * browser, which sends the Studio's own origin.
 */
function hlsDrmConfig(drm) {
  const forbidden = /^(referer|origin|host|cookie)$/i;
  const headers = Object.entries(drm.headers || {}).filter(([k]) => !forbidden.test(k));
  const drmSystems = {};
  if (drm.widevine?.license_url) drmSystems["com.widevine.alpha"] = { licenseUrl: drm.widevine.license_url };
  if (drm.fairplay?.license_url) {
    drmSystems["com.apple.fps"] = {
      licenseUrl: drm.fairplay.license_url,
      serverCertificateUrl: drm.fairplay.certificate_url,
    };
  }
  return {
    emeEnabled: true,
    drmSystems,
    licenseXhrSetup: headers.length
      ? (xhr, url) => {
          xhr.open("POST", url, true);
          headers.forEach(([k, v]) => xhr.setRequestHeader(k, v));
        }
      : undefined,
  };
}

/**
 * The host's own copy of the film, kept in step with the server state the
 * same way viewers' apps are (seek when more than 2s off). Muted by
 * default so it doesn't feed into the host's microphone.
 */
function ScreeningMonitor({ streamId, state, clockOffset, onDuration }) {
  const videoRef = useRef(null);
  const [source, setSource] = useState(null);
  const [error, setError] = useState(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getPremiereSource(streamId)
      .then((res) => !cancelled && setSource(res.data))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [streamId]);

  // Attach the source. hls.js for HLS where the browser can't play it
  // natively, and always for DRM titles: it drives the browser's EME
  // (Widevine in Chrome/Edge/Firefox, FairPlay in Safari) with the same
  // licence endpoints the apps use.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !source?.stream_url) return;
    const url = source.stream_url;
    const drm = source.drm;
    let hls;
    const isHls = /\.m3u8(\?|$)/i.test(url);
    if (drm && !isHls) return; // shown below: browser preview needs HLS
    if (drm || (isHls && !video.canPlayType("application/vnd.apple.mpegurl"))) {
      import("hls.js").then(({ default: Hls }) => {
        if (!Hls.isSupported()) return setError("This browser can't play the monitor stream.");
        hls = new Hls(drm ? hlsDrmConfig(drm) : {});
        hls.on(Hls.Events.ERROR, (_e, data) => {
          if (!data.fatal) return;
          setError(
            drm && /key|drm|eme|license/i.test(`${data.type} ${data.details}`)
              ? "This browser couldn't get a DRM licence for the preview. Viewers' apps aren't affected."
              : "The monitor stream stopped. Viewers aren't affected."
          );
        });
        hls.loadSource(url);
        hls.attachMedia(video);
      });
    } else {
      video.src = url;
    }
    return () => {
      if (hls) hls.destroy();
      video.removeAttribute("src");
      video.load();
    };
  }, [source]);

  // Follow the authoritative state.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !state) return;
    const sync = () => {
      const target = premierePositionNow(state, clockOffset);
      if (Math.abs(video.currentTime - target) > 2) video.currentTime = target;
      if (state.playback_state === "playing" && video.paused) video.play().catch(() => {});
      if (state.playback_state !== "playing" && !video.paused) video.pause();
    };
    sync();
    const id = setInterval(sync, 3000);
    return () => clearInterval(id);
  }, [state, clockOffset, source]);

  if (error) return <p className="text-xs text-zinc-500">Monitor unavailable: {error}</p>;
  if (source?.drm && !/\.m3u8(\?|$)/i.test(source.stream_url || "")) {
    return (
      <p className="text-xs text-zinc-500">
        This DRM title can&apos;t be previewed in the browser. Viewers&apos; apps play it normally.
      </p>
    );
  }

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-xl border border-white/10 bg-black aspect-video">
      {!source && (
        <div className="absolute inset-0 grid place-items-center text-zinc-600">
          <LoaderCircle className="animate-spin" />
        </div>
      )}
      <video
        ref={videoRef}
        muted={muted}
        playsInline
        onLoadedMetadata={(e) => onDuration(Math.floor(e.currentTarget.duration) || null)}
        className="absolute inset-0 w-full h-full object-contain"
      />
      <span className="absolute top-2 left-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-300">
        What viewers see
      </span>
      <button
        onClick={() => setMuted((m) => !m)}
        className="absolute bottom-2 right-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-black"
        aria-label={muted ? "Unmute monitor" : "Mute monitor"}
        title={muted ? "Unmute (use headphones so it isn't picked up by your mic)" : "Mute"}
      >
        {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Guests (cast & crew)                                                */
/* ------------------------------------------------------------------ */

export function GuestsCard({ streamId }) {
  const [guests, setGuests] = useState(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    listGuests(streamId)
      .then((res) => setGuests(res.data || []))
      .catch(() => setGuests([]));
  }, [streamId]);

  const invite = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await inviteGuest(streamId, email.trim(), role.trim());
      setGuests((prev) => [...(prev || []).filter((g) => g.id !== res.data.id), res.data]);
      setEmail("");
      setRole("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (invite) => {
    try {
      await revokeGuest(streamId, invite.id);
      setGuests((prev) => prev.filter((g) => g.id !== invite.id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/[0.05] p-4">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
        <UserPlus size={14} className="text-amber-300" /> Cast &amp; crew guests
      </p>
      <p className="mt-1 text-xs text-zinc-500">
        Invited guests get in free and can step on stage without raising a hand. They need a Rukolix account.
      </p>

      <form onSubmit={invite} className="mt-3 flex flex-wrap gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Guest's Rukolix email"
          className="flex-1 min-w-[160px] rounded-lg bg-black/40 border border-white/[0.08] px-3 py-2 text-xs text-white outline-none focus:border-amber-500/50"
        />
        <input
          value={role}
          onChange={(e) => setRole(e.target.value)}
          maxLength={60}
          placeholder="Role (e.g. Lead actor)"
          className="w-36 rounded-lg bg-black/40 border border-white/[0.08] px-3 py-2 text-xs text-white outline-none focus:border-amber-500/50"
        />
        <button
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 px-3 py-2 text-xs font-semibold text-black disabled:opacity-60"
        >
          {busy ? <LoaderCircle size={12} className="animate-spin" /> : <Send size={12} />} Invite
        </button>
      </form>
      {error && <p className="mt-2 text-xs text-amber-400">{error}</p>}

      {guests && guests.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {guests.map((g) => (
            <li key={g.id} className="flex items-center gap-2 rounded-lg bg-black/30 px-3 py-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs text-white">{g.user?.name || g.user?.email}</span>
                <span className="block text-[10px] text-zinc-500">
                  {g.role_label || "Guest"} · {g.status === "accepted" ? "Accepted" : g.status === "declined" ? "Declined" : "Invited"}
                </span>
              </span>
              <button onClick={() => revoke(g)} className="rounded p-1 text-zinc-500 hover:text-red-300" aria-label="Revoke invite">
                <X size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pre-live summary chips                                              */
/* ------------------------------------------------------------------ */

export function PremiereChecklistInfo({ stream }) {
  const p = stream.premiere;
  const [copied, setCopied] = useState(false);
  if (!p) return null;
  const c = p.content;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(p.share_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy the premiere link", p.share_url);
    }
  };

  return (
    <div className="flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-3">
      {c?.poster_url && (
        // eslint-disable-next-line @next/next/no-img-element -- remote CDN poster
        <img src={c.poster_url} alt="" className="w-14 aspect-[2/3] rounded-md object-cover" />
      )}
      <div className="min-w-0 flex-1 text-xs">
        <p className="font-semibold text-white truncate">
          {c?.series_title ? `${c.series_title} — ` : ""}
          {c?.title}
        </p>
        <p className="mt-1 text-zinc-400">
          {p.access === "paid" ? (
            <>
              <Ticket size={11} className="inline -mt-0.5 mr-1" />
              {Number(p.ticket_price).toLocaleString()} ticket · {p.tickets_sold} sold
            </>
          ) : (
            "Free for active subscribers"
          )}
        </p>
        <p className="mt-0.5 text-zinc-500">
          {p.red_carpet ? `Red carpet ~${p.preshow_minutes ?? 0}m` : "No preshow"} ·{" "}
          {p.post_qa ? `Q&A ~${p.qa_minutes ?? 0}m` : "No Q&A"}
        </p>
        <button onClick={share} className="mt-1.5 inline-flex items-center gap-1 text-amber-300 hover:text-amber-200">
          <Share2 size={11} /> {copied ? "Link copied" : "Copy share link"}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* After: results + publication decision                               */
/* ------------------------------------------------------------------ */

export function PremiereResults({ stream, stats }) {
  const p = stats?.premiere;
  if (!p) return null;

  const cards = [
    p.access === "paid" && { icon: Ticket, label: "Tickets sold", value: p.tickets_sold },
    p.access === "paid" && { icon: Coins, label: "Ticket earnings", value: Number(p.ticket_revenue_earnings).toLocaleString() },
    { icon: Timer, label: "Screening time", value: fmtClock(p.screening_seconds) },
    { icon: ShieldAlert, label: "Blocked entry attempts", value: p.rejected_access_attempts },
  ].filter(Boolean);

  return (
    <div className="mt-8 space-y-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
        <Clapperboard size={15} /> Premiere
        {p.phase === "cancelled" && <span className="text-xs font-normal text-zinc-400">— cancelled; tickets were refunded</span>}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl bg-amber-500/[0.05] border border-amber-500/15 p-4">
            <Icon size={16} className="text-amber-300/70" />
            <p className="mt-3 text-xl font-semibold text-white tabular-nums">{value}</p>
            <p className="text-xs text-zinc-500">{label}</p>
          </div>
        ))}
      </div>
      {p.access === "paid" && p.tickets_refunded > 0 && (
        <p className="text-xs text-zinc-500">{p.tickets_refunded} ticket(s) refunded. Gross ticket sales: {Number(p.ticket_revenue_gross).toLocaleString()}.</p>
      )}
      {p.phase === "completed" && <PublicationDecision stream={stream} decided={p.publication_decision} />}
    </div>
  );
}

function PublicationDecision({ stream, decided }) {
  const [choice, setChoice] = useState(decided || null);
  const [when, setWhen] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [minWhen] = useState(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });

  const submit = async () => {
    if (!choice) return;
    if (choice === "publish_later" && !when) return setError("Pick when it should go live.");
    setBusy(true);
    setError(null);
    try {
      const res = await decidePremierePublication(stream.id, choice, choice === "publish_later" ? new Date(when).toISOString() : null);
      setResult(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const options = [
    ["publish_now", "Publish now", "Send it for review; it goes live once approved."],
    ["publish_later", "Publish later", "Send it for review with a release date."],
    ["keep_unpublished", "Keep unpublished", "Leave it private. Publish any time from Content."],
  ];

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-black/30 p-5">
      <p className="text-sm font-semibold text-white">What happens to the title now?</p>
      <p className="mt-1 text-xs text-zinc-500">
        The premiere didn&apos;t publish anything. Publishing uses the normal review, same as any upload.
      </p>

      {result ? (
        <p className="mt-4 flex items-start gap-2 text-sm text-emerald-300">
          <CircleCheck size={16} className="mt-0.5 shrink-0" /> {result.message}
        </p>
      ) : (
        <>
          <div className="mt-4 grid gap-2 md:grid-cols-3">
            {options.map(([key, label, sub]) => (
              <button
                key={key}
                onClick={() => setChoice(key)}
                className={`text-left rounded-xl border px-4 py-3 transition-colors ${
                  choice === key ? "border-amber-400/60 bg-amber-500/10" : "border-white/[0.08] hover:border-white/20"
                }`}
              >
                <span className="block text-sm font-semibold text-white">{label}</span>
                <span className="mt-0.5 block text-[11px] text-zinc-500">{sub}</span>
              </button>
            ))}
          </div>
          {choice === "publish_later" && (
            <label className="mt-3 flex items-center gap-2 text-xs text-zinc-400">
              <Clock size={13} /> Release at
              <input
                type="datetime-local"
                min={minWhen}
                value={when}
                onChange={(e) => setWhen(e.target.value)}
                className="rounded-lg bg-black/40 border border-white/[0.08] px-2.5 py-1.5 text-white [color-scheme:dark] outline-none"
              />
            </label>
          )}
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={submit}
              disabled={!choice || busy}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-2 text-sm font-semibold text-black disabled:opacity-50"
            >
              {busy && <LoaderCircle size={14} className="animate-spin" />} Confirm
            </button>
            {decided && <span className="text-xs text-zinc-500">Previously chose: {decided.replace("_", " ")}</span>}
            {error && <span className="text-xs text-amber-400">{error}</span>}
          </div>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function BigButton({ onClick, busy, icon: Icon, children, tone = "amber" }) {
  return (
    <button
      onClick={onClick}
      disabled={!!busy}
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-60 ${
        tone === "amber" ? "bg-amber-400 hover:bg-amber-300 text-black" : "bg-white/[0.08] hover:bg-white/[0.14] text-white"
      }`}
    >
      {busy ? <LoaderCircle size={15} className="animate-spin" /> : <Icon size={15} />}
      {children}
    </button>
  );
}

function IconBtn({ onClick, icon: Icon, label, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="rounded-xl bg-white/[0.05] hover:bg-white/[0.1] p-2.5 text-zinc-200 disabled:opacity-40"
    >
      <Icon size={15} />
    </button>
  );
}

function fmtClock(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`;
}
