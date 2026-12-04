"use client";

import { useEffect, useState } from "react";
import { Film, Image as ImageIcon, Music, PlugZap, Subtitles } from "lucide-react";
import { getDeliverySpecs } from "@/lib/api/studioLibrary";

/**
 * Delivery specs (Studios Phase 4): what Rukolix accepts, read from the
 * server's config so this page and the file checks always agree.
 */
export default function DeliverySpecsPage() {
  const [state, setState] = useState(null); // { data } | { error }

  useEffect(() => {
    let cancelled = false;
    getDeliverySpecs()
      .then((data) => !cancelled && setState({ data }))
      .catch((err) => !cancelled && setState({ error: err.message || "Couldn't load the delivery specs." }));
    return () => {
      cancelled = true;
    };
  }, []);

  const s = state?.data;
  const list = (a) => (a || []).map((x) => x.toUpperCase()).join(", ");
  const mmss = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <div className="mx-auto max-w-5xl space-y-6 text-zinc-100">
      <div>
        <h1 className="text-xl font-bold">Delivery specs</h1>
        <p className="text-xs text-zinc-500">
          What Rukolix accepts. Every file you add is checked against these; results show on each title&apos;s Delivery tab.
        </p>
      </div>

      {!state && <div className="h-64 animate-pulse rounded-xl bg-[#181818]" />}
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}

      {s && (
        <>
          {!s.ffprobe_connected && (
            <div className="flex gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 text-xs text-zinc-400">
              <PlugZap size={15} className="mt-0.5 shrink-0 text-zinc-500" />
              <span>
                Full video measurement isn&apos;t connected yet: resolution and length come from the video provider where it
                reports them; audio, codec and bitrate are not measured yet. Please still deliver to these specs.
              </span>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <Card icon={Film} title="Video (feature, episode, reel)">
              <Row k="Containers" v={list(s.video.containers)} />
              <Row k="Video codecs" v={list(s.video.codecs)} />
              <Row k="Resolution" v={`At least ${s.video.min_height}p (required), ${s.video.recommended_height}p recommended`} />
              <Row k="Frame rate" v={`${s.video.min_fps}–${s.video.max_fps} fps`} />
              <Row k="Bitrate" v={`${s.video.min_bitrate_kbps} kbps or more recommended`} />
              <Row k="Length" v={`At least ${s.video.min_duration_seconds} seconds; within ${s.duration_tolerance_minutes} min of the runtime you enter`} />
            </Card>

            <Card icon={Film} title="Trailers and shorts">
              <Row k="Trailer resolution" v={`At least ${s.trailer.min_height}p`} />
              <Row k="Trailer length" v={`Up to ${mmss(s.trailer.max_duration_seconds)}`} />
              <Row k="Short resolution" v={`At least ${s.short.min_height}p`} />
              <Row k="Short length" v={`Up to ${mmss(s.short.max_duration_seconds)}`} />
            </Card>

            <Card icon={Music} title="Audio">
              <Row k="Codecs" v={list(s.audio.codecs)} />
              <Row k="Channels" v={s.audio.min_channels >= 2 ? "Stereo or better" : `${s.audio.min_channels}+`} />
              <Row k="Sample rate" v={`${(s.audio.min_sample_rate / 1000).toFixed(1)} kHz or more`} />
            </Card>

            <Card icon={ImageIcon} title="Artwork">
              {["poster", "banner"].map((k) => (
                <Row key={k} k={s.artwork[k].label} v={`${s.artwork[k].ratio_label}, at least ${s.artwork[k].min_width}×${s.artwork[k].min_height}`} />
              ))}
              <Row k="File types" v={list(s.artwork.types)} />
              <Row k="File size" v={`Up to ${Math.round(s.artwork.max_kb / 1024)} MB`} />
            </Card>

            <Card icon={Subtitles} title="Subtitles">
              <Row k="Formats" v={list(s.subtitles.formats)} />
              <Row k="Encoding" v="UTF-8" />
              <Row k="Content" v={`At least ${s.subtitles.min_cues} lines; each line must end after it starts`} />
            </Card>
          </div>

          <p className="text-[11px] text-zinc-600">
            Failing a required spec blocks delivery readiness; a recommendation only shows a warning. Rukolix review still makes the final decision.
          </p>
        </>
      )}
    </div>
  );
}

function Card({ icon: Icon, title, children }) {
  return (
    <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-200">
        <Icon size={15} /> {title}
      </h2>
      <dl className="space-y-2">{children}</dl>
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div className="grid grid-cols-3 gap-3 text-xs">
      <dt className="text-zinc-500">{k}</dt>
      <dd className="col-span-2 text-zinc-200">{v}</dd>
    </div>
  );
}
