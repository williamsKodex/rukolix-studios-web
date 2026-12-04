"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, CircleHelp, Loader2, PlugZap, RefreshCw, ShieldAlert, Truck, XCircle } from "lucide-react";
import { getTitleChecks, recheckTitle } from "@/lib/api/studioLibrary";
import { formatDate, timeAgo } from "./status";

/* Studios Phase 4: delivery readiness and technical checks. */

const READY_TONE = {
  ready: { label: "Ready for delivery", cls: "text-emerald-300 border-emerald-900/60 bg-emerald-950/20", Icon: CheckCircle2 },
  needs_attention: { label: "Needs attention", cls: "text-amber-300 border-amber-900/60 bg-amber-950/20", Icon: AlertTriangle },
  blocked: { label: "Blocked", cls: "text-red-300 border-red-900/60 bg-red-950/20", Icon: XCircle },
};

const ITEM_ICON = {
  ok: <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-400" />,
  warning: <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-400" />,
  unknown: <CircleHelp size={15} className="mt-0.5 shrink-0 text-zinc-500" />,
  blocked: <XCircle size={15} className="mt-0.5 shrink-0 text-red-400" />,
};

/** The one-line delivery status plus its four parts, for the title overview. */
export function ReadinessCard({ delivery, onGoToTab }) {
  if (!delivery) return null;
  const tone = READY_TONE[delivery.status] || READY_TONE.needs_attention;

  return (
    <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
          <Truck size={15} /> Delivery readiness
        </h2>
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone.cls}`}>
          <tone.Icon size={12} /> {tone.label}
        </span>
      </div>
      <ul className="mt-4 space-y-3">
        {delivery.items.map((it) => (
          <li key={it.key} className="flex gap-2.5 text-sm">
            {ITEM_ICON[it.state] || ITEM_ICON.unknown}
            <span className="min-w-0 flex-1">
              <span className="text-zinc-200">{it.label}</span>
              <span className="text-zinc-500"> — {it.message}</span>
            </span>
            {it.tab && it.state !== "ok" && (
              <button onClick={() => onGoToTab?.(it.tab)} className="shrink-0 text-xs font-semibold text-red-400 hover:text-red-300">
                Open
              </button>
            )}
            {it.href && (
              <Link href={it.href} className="shrink-0 text-xs font-semibold text-red-400 hover:text-red-300">
                View cases
              </Link>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[11px] text-zinc-600">
        Built from your details, the file checks, your rights and open detection cases. It helps you prepare; Rukolix&apos;s review still decides what is published.
      </p>
    </div>
  );
}

const CHECK_TONE = {
  passed: { label: "Passed", cls: "bg-emerald-950/40 text-emerald-300 border-emerald-900/60" },
  warning: { label: "Warning", cls: "bg-amber-950/40 text-amber-300 border-amber-900/60" },
  failed: { label: "Failed", cls: "bg-red-950/40 text-red-300 border-red-900/60" },
  pending: { label: "Checking…", cls: "bg-zinc-800 text-zinc-300 border-zinc-700" },
  not_connected: { label: "Not measured", cls: "bg-zinc-800 text-zinc-400 border-zinc-700" },
  error: { label: "Couldn't check", cls: "bg-zinc-800 text-zinc-400 border-zinc-700" },
};

const FINDING_TONE = { error: "text-red-300", warning: "text-amber-300", info: "text-zinc-400" };

function measuredLine(m) {
  if (!m) return null;
  const bits = [];
  if (m.width && m.height) bits.push(`${m.width}×${m.height}`);
  else if (m.height) bits.push(`${m.height}p`);
  if (m.video_codec) bits.push(m.video_codec.toUpperCase());
  if (m.fps) bits.push(`${m.fps} fps`);
  if (m.bitrate_kbps) bits.push(`${m.bitrate_kbps} kbps`);
  if (m.duration) bits.push(m.duration >= 3600 ? `${Math.floor(m.duration / 3600)}h ${Math.round((m.duration % 3600) / 60)}m` : `${Math.round(m.duration / 60)} min`);
  if (m.audio_codec) bits.push(`${m.audio_codec.toUpperCase()} ${m.audio_channels || "?"}ch`);
  if (m.type) bits.push(m.type.toUpperCase());
  if (m.kb) bits.push(m.kb >= 1024 ? `${(m.kb / 1024).toFixed(1)} MB` : `${m.kb} KB`);
  if (m.format) bits.push(m.format.toUpperCase());
  if (m.cues) bits.push(`${m.cues} lines`);
  return bits.join(" · ");
}

/** The Delivery tab: every file's check result, and a re-check button. */
export function DeliveryPanel({ type, id }) {
  const [state, setState] = useState(null); // { key, data } | { key, error }
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const key = `${type}:${id}:${reload}`;

  useEffect(() => {
    let cancelled = false;
    getTitleChecks(type, id)
      .then((data) => !cancelled && setState({ key, data }))
      .catch((err) => !cancelled && setState({ key, error: err.message || "Couldn't load the checks." }));
    return () => {
      cancelled = true;
    };
  }, [type, id, key]);

  // While anything is still being checked, look again every 10 seconds.
  const pending = state?.data?.summary?.pending > 0;
  useEffect(() => {
    if (!pending) return undefined;
    const t = setTimeout(() => setReload((n) => n + 1), 10000);
    return () => clearTimeout(t);
  }, [pending, reload]);

  async function recheck() {
    setBusy(true);
    setNotice(null);
    try {
      const res = await recheckTitle(type, id);
      setNotice(res.queued ? `Checking ${res.queued} file(s) again.` : "There are no files to check yet.");
      setReload((n) => n + 1);
    } catch (err) {
      setNotice(err.status === 429 ? "Please wait a minute before checking again." : err.message || "Couldn't start the check.");
    } finally {
      setBusy(false);
    }
  }

  if (!state) return <Skeleton />;
  if (state.error) return <p className="text-sm text-red-400">{state.error}</p>;
  const { data: checks, summary, ffprobe_connected: probe } = state.data;

  // Group by the record that holds the files (the title, then each episode/part).
  const groups = [];
  checks.forEach((c) => {
    const k = `${c.subject_type}:${c.subject_id}`;
    let g = groups.find((x) => x.k === k);
    if (!g) groups.push((g = { k, label: c.subject_label || (["movie", "series", "reel"].includes(c.subject_type) ? "This title" : c.subject_type), rows: [] }));
    g.rows.push(c);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#272727] bg-[#181818] p-5">
        <div>
          <h2 className="text-sm font-semibold text-zinc-200">File checks</h2>
          <p className="mt-1 text-xs text-zinc-500">
            {summary.passed} passed · {summary.warning} warning · {summary.failed} failed
            {summary.pending ? ` · ${summary.pending} checking` : ""}
            {summary.not_connected ? ` · ${summary.not_connected} not measured` : ""}
            {" · "}
            <Link href="/studio/delivery-specs" className="text-red-400 hover:text-red-300">
              Delivery specs
            </Link>
          </p>
        </div>
        <button
          onClick={recheck}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50"
        >
          {busy ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />} Check again
        </button>
        {notice && <p className="w-full text-xs text-zinc-400">{notice}</p>}
      </div>

      {!probe && (
        <div className="flex gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 text-xs text-zinc-400">
          <PlugZap size={15} className="mt-0.5 shrink-0 text-zinc-500" />
          <span>
            Full video measurement (audio, codec, bitrate) isn&apos;t connected yet. Video files are measured from the video
            provider&apos;s data where it is available, and otherwise shown as &quot;Not measured&quot; — never as passed.
          </span>
        </div>
      )}

      {groups.length === 0 ? (
        <p className="rounded-xl border border-[#272727] bg-[#181818] p-5 text-sm text-zinc-500">
          No files have been checked yet. Files are checked automatically when you add them.
        </p>
      ) : (
        groups.map((g) => (
          <div key={g.k} className="rounded-xl border border-[#272727] bg-[#181818]">
            <p className="border-b border-[#272727] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">{g.label}</p>
            <ul className="divide-y divide-[#232323]">
              {g.rows.map((c) => {
                const tone = CHECK_TONE[c.status] || CHECK_TONE.error;
                const line = measuredLine(c.measured);
                return (
                  <li key={c.id} className="px-5 py-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm text-zinc-200">{c.asset_label}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${tone.cls}`}>{tone.label}</span>
                    </div>
                    {line && <p className="mt-1 text-xs text-zinc-500">{line}</p>}
                    {c.findings?.length > 0 && (
                      <ul className="mt-1.5 space-y-0.5">
                        {c.findings.map((f, i) => (
                          <li key={i} className={`text-xs ${FINDING_TONE[f.level] || "text-zinc-400"}`}>
                            {f.message}
                          </li>
                        ))}
                      </ul>
                    )}
                    {c.checked_at && (
                      <p className="mt-1 text-[11px] text-zinc-600" title={formatDate(c.checked_at, true)}>
                        Checked {timeAgo(c.checked_at)}
                        {c.method === "provider" ? " from the video provider's data" : ""}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}

      <p className="flex items-center gap-1.5 text-[11px] text-zinc-600">
        <ShieldAlert size={12} /> A failed check also opens a case under Copyright &amp; detection, and clears itself when the file is fixed.
      </p>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl bg-[#181818]" />
      ))}
    </div>
  );
}
