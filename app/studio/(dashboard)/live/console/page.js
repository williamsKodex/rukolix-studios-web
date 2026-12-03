"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  MonitorX,
  Eye,
  TrendingUp,
  Radio,
  Settings2,
  LoaderCircle,
  Disc,
  CalendarClock,
  Wifi,
  WifiOff,
  CircleStop,
  Users,
  Timer,
  Gift,
  Coins,
  MessageCircleQuestion,
  ChartColumn,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getLiveStream, getLiveAnalytics } from "@/lib/api/distributorLive";
import { useHostBroadcast } from "@/lib/live/useHostBroadcast";
import { useLiveChat } from "@/lib/live/useLiveChat";
import { useSpeakerQueue, useHostPoll } from "@/lib/live/useHostPanels";
import VideoTile from "@/Components/studio/live/VideoTile";
import ConsoleSidePanel from "@/Components/studio/live/ConsoleSidePanel";
import { usePremiereControl } from "@/lib/live/usePremiereControl";
import {
  PremiereControlBar,
  GuestsCard,
  PremiereChecklistInfo,
  PremiereResults,
} from "@/Components/studio/live/PremierePanel";

// Mirrors LiveStreamController::VIEWER_UID_OFFSET on the backend.
const VIEWER_UID_OFFSET = 1_000_000;

export default function LiveConsolePage() {
  return (
    <Suspense fallback={null}>
      <LiveConsole />
    </Suspense>
  );
}

function LiveConsole() {
  const streamId = useSearchParams().get("id");
  const { distributor } = useAuth();

  const [stream, setStream] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    if (!streamId) return;
    getLiveStream(streamId)
      .then((res) => setStream(res.data))
      .catch((err) => setLoadError(err.status === 404 ? "This stream doesn't exist or isn't yours." : err.message));
  }, [streamId]);

  const host = useHostBroadcast(streamId);
  const isLive = host.phase === "live";
  const chat = useLiveChat(isLive ? host.chat : null, distributor?.company_name);
  const speakers = useSpeakerQueue(streamId, isLive);
  const poll = useHostPoll(streamId, isLive);
  const isPremiere = !!stream?.premiere;
  const premiere = usePremiereControl(streamId, isLive && isPremiere);

  // Start the camera preview as soon as we know the stream can go live.
  const { startPreview, phase } = host;
  useEffect(() => {
    if (stream && stream.status !== "ended" && phase === "idle") startPreview();
  }, [stream, phase, startPreview]);

  if (!streamId) return <CenterNote title="No stream selected" back />;
  if (loadError) return <CenterNote title="Couldn't open this stream" body={loadError} back />;
  if (!stream) {
    return (
      <div className="h-[70vh] flex items-center justify-center text-zinc-500">
        <LoaderCircle className="animate-spin" />
      </div>
    );
  }

  if (host.phase === "superseded") {
    return (
      <CenterNote
        icon={Radio}
        title="You're now hosting from another device"
        body="This stream went live from the Rukolix app or another browser, so this console disconnected. The stream is still live there."
        back
      />
    );
  }

  if (host.phase === "lost") {
    return (
      <CenterNote
        icon={WifiOff}
        title="Stream ended"
        body="We lost contact with this console for too long, so the stream was ended for viewers."
        back
      />
    );
  }

  if (host.phase === "ended" || stream.status === "ended") {
    return <EndedSummary stream={stream} />;
  }

  return (
    <div className="-m-6 min-h-[calc(100vh-56px)] bg-[#0b0b0d] p-4 lg:p-5 flex flex-col gap-4">
      <TopBar stream={stream} host={host} />

      <div className="flex-1 min-h-0 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-3 min-w-0">
          <Stage host={host} chat={chat} speakers={speakers} />
          <ControlDock host={host} stream={stream} />
          {isPremiere && <PremiereControlBar streamId={streamId} stream={stream} control={premiere} isLive={isLive} />}
        </div>

        <div className="h-[560px] lg:h-[calc(100vh-56px-40px-64px)]">
          {isLive ? (
            <ConsoleSidePanel
              streamId={streamId}
              chat={chat}
              speakers={speakers}
              poll={poll}
              hostChatId={host.chat?.userId}
            />
          ) : (
            <Checklist stream={stream} host={host} />
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Top bar                                                             */
/* ------------------------------------------------------------------ */

function useElapsed(since) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!since) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [since]);
  if (!since) return "00:00";
  const s = Math.max(0, Math.floor((now - since.getTime()) / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

function TopBar({ stream, host }) {
  const [confirming, setConfirming] = useState(false);
  const [ending, setEnding] = useState(false);
  const elapsed = useElapsed(host.phase === "live" ? host.startedAt : null);
  const isLive = host.phase === "live";

  const end = async () => {
    setEnding(true);
    await host.end();
  };

  return (
    <header className="flex flex-wrap items-center gap-3">
      <Link
        href="/studio/live"
        className="w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] flex items-center justify-center text-zinc-300"
        aria-label="Back to live streams"
      >
        <ArrowLeft size={18} />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2.5">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> LIVE
            </span>
          ) : (
            <span className="rounded-md bg-white/[0.08] px-2 py-0.5 text-[11px] font-semibold tracking-wider text-zinc-300">
              {host.phase === "connecting" ? "CONNECTING" : "PREVIEW"}
            </span>
          )}
          <h1 className="truncate text-base font-semibold text-white">{stream.title}</h1>
        </div>
        {stream.description && <p className="truncate text-xs text-zinc-500 mt-0.5">{stream.description}</p>}
      </div>

      {isLive && (
        <div className="flex items-center gap-2">
          <Stat icon={Timer} label="Live for" value={elapsed} mono />
          <Stat icon={Eye} label="Watching" value={host.viewerCount} />
          <Stat icon={TrendingUp} label="Peak" value={host.peakViewers} />
          <NetworkPill quality={host.uplinkQuality} reconnecting={host.reconnecting} />
        </div>
      )}

      {isLive &&
        (confirming ? (
          <div className="flex items-center gap-2 rounded-xl bg-red-950/60 border border-red-500/30 pl-3 pr-1.5 py-1.5">
            <span className="text-xs text-red-200">End for everyone?</span>
            <button
              onClick={() => setConfirming(false)}
              className="rounded-lg px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              onClick={end}
              disabled={ending}
              className="rounded-lg bg-red-600 hover:bg-red-500 px-3 py-1 text-xs font-semibold text-white"
            >
              {ending ? "Ending…" : "End stream"}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-600/10 hover:bg-red-600/20 px-4 py-2 text-sm font-semibold text-red-300"
          >
            <CircleStop size={16} /> End stream
          </button>
        ))}
    </header>
  );
}

function Stat({ icon: Icon, label, value, mono }) {
  return (
    <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.05] px-3 py-1.5">
      <Icon size={14} className="text-zinc-500" />
      <div className="leading-tight">
        <p className="text-[9px] uppercase tracking-wider text-zinc-500">{label}</p>
        <p className={`text-sm font-semibold text-white ${mono ? "tabular-nums" : ""}`}>{value}</p>
      </div>
    </div>
  );
}

function NetworkPill({ quality, reconnecting }) {
  // Agora: 0 unknown, 1 excellent, 2 good, 3 poor-ish, 4 poor, 5 bad, 6 down
  const label = reconnecting ? "Reconnecting" : quality === 0 ? "Checking" : quality <= 2 ? "Excellent" : quality === 3 ? "Fair" : "Poor";
  const tone = reconnecting || quality >= 4 ? "text-red-400" : quality === 3 ? "text-amber-400" : "text-emerald-400";
  return (
    <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.05] px-3 py-1.5">
      {reconnecting ? <WifiOff size={14} className={tone} /> : <Wifi size={14} className={tone} />}
      <div className="leading-tight">
        <p className="text-[9px] uppercase tracking-wider text-zinc-500">Network</p>
        <p className={`text-sm font-semibold ${tone}`}>{label}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stage                                                               */
/* ------------------------------------------------------------------ */

function Stage({ host, chat, speakers }) {
  const nameForUid = useMemo(() => {
    const map = {};
    speakers.approved.forEach((r) => {
      map[VIEWER_UID_OFFSET + r.user_id] = r.user?.name;
    });
    return map;
  }, [speakers.approved]);

  return (
    <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-white/[0.06] bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]">
      <style>{`
        @keyframes rx-float { 0% { transform: translateY(0) scale(.6); opacity: 0 } 15% { opacity: 1; transform: translateY(-20px) scale(1.1) } 100% { transform: translateY(-260px) scale(1); opacity: 0 } }
      `}</style>

      {host.localVideoTrack ? (
        <VideoTile
          track={host.localVideoTrack}
          mirror={!host.screenSharing}
          fit={host.screenSharing ? "contain" : "cover"}
          className="absolute inset-0"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-zinc-600">
          {host.error ? <VideoOff size={36} /> : <LoaderCircle className="animate-spin" />}
        </div>
      )}

      {host.camMuted && !host.screenSharing && (
        <div className="absolute inset-0 bg-[#0f0f11] flex flex-col items-center justify-center gap-2 text-zinc-400">
          <VideoOff size={32} />
          <span className="text-sm">Camera is off — viewers see a black screen</span>
        </div>
      )}

      {/* soft vignette for legibility of overlays */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

      {host.reconnecting && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-amber-500/90 text-black text-xs font-semibold px-3 py-1.5 flex items-center gap-2">
          <LoaderCircle size={13} className="animate-spin" /> Reconnecting… viewers may see a freeze
        </div>
      )}

      {host.screenSharing && (
        <div className="absolute top-4 left-4 rounded-full bg-sky-500/90 text-white text-xs font-semibold px-3 py-1.5 flex items-center gap-1.5">
          <MonitorUp size={13} /> Sharing your screen
        </div>
      )}

      {/* Mic level meter */}
      <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-black/60 backdrop-blur px-3 py-1.5">
        {host.micMuted ? <MicOff size={14} className="text-red-400" /> : <Mic size={14} className="text-white" />}
        <div className="flex items-end gap-0.5 h-3.5">
          {[0.08, 0.2, 0.35, 0.55, 0.75].map((t, i) => (
            <span
              key={i}
              className={`w-1 rounded-sm transition-colors ${host.micLevel > t ? "bg-emerald-400" : "bg-white/20"}`}
              style={{ height: `${40 + i * 15}%` }}
            />
          ))}
        </div>
      </div>

      {/* Floating reactions from viewers */}
      <div className="pointer-events-none absolute bottom-16 right-6 w-16 h-72">
        {chat.reactions.map((r, i) => (
          <span
            key={r.id}
            className="absolute bottom-0 text-3xl"
            style={{ left: `${(i * 37) % 40}px`, animation: "rx-float 3.4s ease-out forwards" }}
          >
            {r.emoji}
          </span>
        ))}
      </div>

      {/* Promoted speakers */}
      {host.remoteUsers.length > 0 && (
        <div className="absolute top-4 right-4 flex flex-col gap-2 w-[22%] min-w-[120px]">
          {host.remoteUsers.map((u) => (
            <VideoTile key={u.uid} track={u.videoTrack} className="aspect-video rounded-xl border border-white/15 shadow-xl">
              {!u.hasVideo && (
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-900 text-zinc-500">
                  <Users size={18} />
                </div>
              )}
              <span className="absolute bottom-1 left-1.5 right-1.5 truncate rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                {nameForUid[u.uid] || "Guest"}
              </span>
            </VideoTile>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

function ControlDock({ host, stream }) {
  const [showDevices, setShowDevices] = useState(false);
  const isLive = host.phase === "live";
  const connecting = host.phase === "connecting";
  const resuming = stream.status === "live";

  return (
    <div className="relative flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.06] bg-[#141416] p-2.5">
      <DockButton
        onClick={host.toggleMic}
        active={!host.micMuted}
        danger={host.micMuted}
        icon={host.micMuted ? MicOff : Mic}
        label={host.micMuted ? "Unmute" : "Mute"}
      />
      <DockButton
        onClick={host.toggleCamera}
        active={!host.camMuted}
        danger={host.camMuted}
        icon={host.camMuted ? VideoOff : Video}
        label={host.camMuted ? "Start video" : "Stop video"}
      />
      <DockButton
        onClick={host.screenSharing ? host.stopScreenShare : host.startScreenShare}
        disabled={!isLive}
        active={host.screenSharing}
        icon={host.screenSharing ? MonitorX : MonitorUp}
        label={host.screenSharing ? "Stop sharing" : "Share screen"}
        title={isLive ? undefined : "Available once you're live"}
      />
      <DockButton onClick={() => setShowDevices((v) => !v)} icon={Settings2} label="Devices" />

      {showDevices && (
        <div className="absolute bottom-full left-2 mb-2 z-30 w-80 rounded-2xl border border-white/10 bg-[#1c1c1f] p-4 shadow-2xl space-y-3">
          <DeviceSelect label="Camera" value={host.cameraId} options={host.cameras} onChange={host.switchCamera} />
          <DeviceSelect label="Microphone" value={host.micId} options={host.mics} onChange={host.switchMic} />
        </div>
      )}

      <div className="flex-1" />

      {host.error && <p className="text-xs text-amber-400 max-w-sm">{host.error}</p>}

      {!isLive && (
        <button
          onClick={host.goLive}
          disabled={connecting || !host.localVideoTrack}
          className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/40 transition-all"
        >
          {connecting ? <LoaderCircle size={17} className="animate-spin" /> : <Radio size={17} />}
          {connecting ? "Going live…" : resuming ? "Resume hosting here" : "Go live"}
        </button>
      )}
    </div>
  );
}

function DockButton({ icon: Icon, label, onClick, active, danger, disabled, title }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`flex flex-col items-center gap-1 rounded-xl px-3.5 py-2 min-w-[76px] text-[11px] font-medium transition-colors disabled:opacity-35 disabled:cursor-not-allowed ${
        danger
          ? "bg-red-600/15 text-red-300 hover:bg-red-600/25"
          : active
            ? "bg-white/[0.07] text-white hover:bg-white/[0.12]"
            : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
      }`}
    >
      <Icon size={18} />
      {label}
    </button>
  );
}

function DeviceSelect({ label, value, options, onChange }) {
  return (
    <label className="block">
      <span className="text-[11px] uppercase tracking-wider text-zinc-500">{label}</span>
      <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg bg-black/40 border border-white/10 px-2.5 py-2 text-sm text-white outline-none"
      >
        {options.map((d) => (
          <option key={d.deviceId} value={d.deviceId}>
            {d.label || `${label} ${d.deviceId.slice(0, 5)}`}
          </option>
        ))}
      </select>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Pre-live checklist                                                  */
/* ------------------------------------------------------------------ */

function Checklist({ stream, host }) {
  const resuming = stream.status === "live";
  const items = [
    { ok: !!host.localVideoTrack, label: "Camera connected" },
    { ok: host.micLevel > 0.02, label: "Microphone picking up sound", hint: "Say something to test it" },
    { ok: true, label: "Chat, Q&A, raised hands and polls open when you go live" },
  ];

  return (
    <div className="h-full rounded-2xl border border-white/[0.06] bg-[#141416] p-5 flex flex-col gap-5 overflow-y-auto">
      <div>
        <p className="text-[11px] uppercase tracking-wider text-red-400 font-semibold">
          {resuming ? "Resume broadcast" : "Ready to go live?"}
        </p>
        <h2 className="mt-1 text-xl font-semibold text-white leading-snug">{stream.title}</h2>
        {stream.description && <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">{stream.description}</p>}
      </div>

      {stream.premiere && <PremiereChecklistInfo stream={stream} />}

      <div className="flex flex-wrap gap-2">
        {stream.scheduled_at && (
          <Chip icon={CalendarClock}>
            Scheduled {new Date(stream.scheduled_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
          </Chip>
        )}
        {stream.record_enabled && <Chip icon={Disc}>Recording on — replay available after</Chip>}
      </div>

      <ul className="space-y-3">
        {items.map((it) => (
          <li key={it.label} className="flex gap-3">
            <span
              className={`mt-0.5 w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[11px] ${
                it.ok ? "bg-emerald-500/20 text-emerald-300" : "bg-white/[0.06] text-zinc-500"
              }`}
            >
              {it.ok ? "✓" : "•"}
            </span>
            <div>
              <p className={`text-sm ${it.ok ? "text-zinc-200" : "text-zinc-400"}`}>{it.label}</p>
              {!it.ok && it.hint && <p className="text-xs text-zinc-600">{it.hint}</p>}
            </div>
          </li>
        ))}
      </ul>

      <GuestsCard streamId={stream.id} />

      <div className="mt-auto rounded-xl bg-white/[0.03] border border-white/[0.05] p-4 text-xs text-zinc-400 leading-relaxed">
        {resuming ? (
          <>This stream is already live. Hosting here takes over from the device that&apos;s currently broadcasting — it will disconnect automatically.</>
        ) : (
          <>When you go live, everyone on Rukolix gets a notification. Viewers watch in the Rukolix app, where they can chat, react, send gifts and raise a hand to join you.</>
        )}
      </div>
    </div>
  );
}

function Chip({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] border border-white/[0.06] px-3 py-1 text-xs text-zinc-300">
      <Icon size={13} className="text-zinc-500" />
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* After the stream                                                    */
/* ------------------------------------------------------------------ */

function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h ? `${h}h ${m}m` : m ? `${m}m ${s}s` : `${s}s`;
}

function EndedSummary({ stream }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getLiveAnalytics(stream.id)
      .then((res) => setStats(res.data))
      .catch(() => setStats({}));
  }, [stream.id]);

  const cards = stats
    ? [
        { icon: TrendingUp, label: "Peak viewers", value: stats.peak_viewer_count ?? 0 },
        { icon: Users, label: "Unique viewers", value: stats.unique_viewers ?? 0 },
        { icon: Timer, label: "Duration", value: formatDuration(stats.duration_seconds ?? 0) },
        { icon: Eye, label: "Avg. watch time", value: formatDuration(stats.average_watch_seconds ?? 0) },
        { icon: Gift, label: "Gifts", value: `${stats.total_gifts ?? 0} · ${Number(stats.total_gift_earnings ?? 0).toLocaleString()}` },
        { icon: Coins, label: "Tips", value: `${stats.total_tips ?? 0} · ${Number(stats.total_tip_earnings ?? 0).toLocaleString()}` },
        { icon: MessageCircleQuestion, label: "Speakers brought on", value: stats.approved_speakers ?? 0 },
        { icon: ChartColumn, label: "Poll votes", value: stats.total_poll_votes ?? 0 },
      ]
    : [];

  return (
    <div className="max-w-4xl mx-auto py-6">
      <Link href="/studio/live" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white mb-6">
        <ArrowLeft size={15} /> Live streams
      </Link>

      <div className="rounded-3xl border border-white/[0.06] bg-gradient-to-br from-red-950/40 via-[#141416] to-[#141416] p-8">
        <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
          {stream.premiere?.phase === "cancelled" ? "Premiere cancelled" : stream.premiere ? "Premiere ended" : "Stream ended"}
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-white">{stream.title}</h1>
        <p className="mt-1 text-sm text-zinc-400">Nice work. Here&apos;s how it went.</p>

        {!stats ? (
          <div className="py-12 flex justify-center text-zinc-500">
            <LoaderCircle className="animate-spin" />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
            {cards.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl bg-black/30 border border-white/[0.05] p-4">
                <Icon size={16} className="text-zinc-500" />
                <p className="mt-3 text-xl font-semibold text-white tabular-nums">{value}</p>
                <p className="text-xs text-zinc-500">{label}</p>
              </div>
            ))}
          </div>
        )}

        <PremiereResults stream={stream} stats={stats} />

        {stats?.recording_status && (
          <p className="mt-6 text-xs text-zinc-400">
            <Disc size={12} className="inline mr-1.5 -mt-0.5" />
            Recording:{" "}
            {{ ready: "ready — viewers can watch the replay", processing: "processing, usually ready within a few minutes", failed: "failed", recording: "finalizing" }[
              stats.recording_status
            ] || stats.recording_status}
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function CenterNote({ icon: Icon = Radio, title, body, back }) {
  return (
    <div className="h-[70vh] flex flex-col items-center justify-center text-center gap-3 px-6">
      <div className="w-14 h-14 rounded-2xl bg-white/[0.05] flex items-center justify-center text-zinc-400">
        <Icon size={24} />
      </div>
      <h1 className="text-lg font-semibold text-white">{title}</h1>
      {body && <p className="text-sm text-zinc-400 max-w-md leading-relaxed">{body}</p>}
      {back && (
        <Link href="/studio/live" className="mt-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] px-4 py-2 text-sm text-white">
          Back to live streams
        </Link>
      )}
    </div>
  );
}
