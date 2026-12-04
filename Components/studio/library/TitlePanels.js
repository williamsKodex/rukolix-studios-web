"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, CircleAlert, History, Link2, ListChecks, Loader2 } from "lucide-react";
import { getTitleActivity, getTitleOverview } from "@/lib/api/studioLibrary";
import { CompletenessBar, StatusBadge, formatDate, timeAgo } from "./status";
import { ReadinessCard } from "./DeliveryPanels";

/* -------------------------------------------------------------------- */
/* Overview: what the status means, what's missing, URL imports           */
/* -------------------------------------------------------------------- */

export function TitleOverview({ type, id, version, onGoToDetails, onShowHistory, onGoToTab }) {
  const [state, setState] = useState(null); // { key, data } | { key, error }
  const key = `${type}:${id}:${version}`;

  useEffect(() => {
    let cancelled = false;
    getTitleOverview(type, id)
      .then((data) => !cancelled && setState({ key, data }))
      .catch((err) => !cancelled && setState({ key, error: err.message || "Couldn't load the overview." }));
    return () => {
      cancelled = true;
    };
  }, [type, id, key]);

  if (!state || (state.key !== key && !state.data)) return <PanelSkeleton />;
  if (state.error) return <p className="text-sm text-red-400">{state.error}</p>;

  const { item, status, completeness, can, imports, recent_activity: recent } = state.data;
  const missingReq = completeness.missing_required;
  const missingRec = completeness.missing_recommended;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {/* Status */}
        <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={item.status} />
            <h2 className="text-base font-semibold text-zinc-100">{status.headline}</h2>
          </div>
          <p className="mt-2 text-sm text-zinc-400">{status.text}</p>
          {status.note && (
            <div className="mt-3 rounded-lg border border-orange-900/50 bg-orange-950/20 px-4 py-3 text-sm text-orange-200">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-orange-300/80">Note from Rukolix</p>
              {status.note}
            </div>
          )}
          {status.at && <p className="mt-2 text-xs text-blue-300">Goes live {formatDate(status.at, true)}</p>}
          {status.until && <p className="mt-2 text-xs text-zinc-400">Licence ends {formatDate(status.until)}</p>}
          {item.licence_expiring && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-300">
              <AlertTriangle size={13} /> The licence ends within 30 days.
            </p>
          )}
          {can.submit && !can.submit_verification_ok && (
            <p className="mt-3 text-xs text-amber-300">
              Submitting for review unlocks once your partner verification is approved.{" "}
              <Link href="/studio/onboarding" className="font-semibold underline">
                Finish verification
              </Link>
            </p>
          )}
        </div>

        {/* Studios Phase 4: delivery readiness */}
        <ReadinessCard delivery={state.data.delivery} onGoToTab={onGoToTab} />

        {/* Completeness */}
        <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <ListChecks size={15} /> Details checklist
            </h2>
            <span className={`text-xs ${completeness.ready ? "text-emerald-400" : "text-amber-300"}`}>
              {completeness.ready ? "Ready for review" : `${completeness.required_done} of ${completeness.required_total} required done`}
            </span>
          </div>
          <div className="mt-3">
            <CompletenessBar completeness={completeness} />
          </div>

          {missingReq.length > 0 && (
            <Checklist title="Required before review" tone="required" items={missingReq} />
          )}
          {missingRec.length > 0 && <Checklist title="Recommended" tone="recommended" items={missingRec} />}
          {missingReq.length === 0 && missingRec.length === 0 && (
            <p className="mt-4 flex items-center gap-2 text-sm text-emerald-300">
              <CheckCircle2 size={15} /> Every detail is filled in.
            </p>
          )}
          {(missingReq.length > 0 || missingRec.length > 0) && (
            <button onClick={onGoToDetails} className="mt-4 text-xs font-semibold text-red-400 hover:text-red-300">
              Edit details →
            </button>
          )}
          <p className="mt-3 text-[11px] text-zinc-600">
            This checklist helps you prepare the title. Rukolix&apos;s review still decides whether it is published.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Recent activity */}
        <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <History size={15} /> Recent activity
            </h2>
            <button onClick={onShowHistory} className="text-xs text-zinc-400 hover:text-white">
              Full history
            </button>
          </div>
          {recent.length === 0 ? (
            <p className="mt-3 text-xs text-zinc-500">No activity recorded yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {recent.map((a) => (
                <li key={a.id} className="text-xs">
                  <p className="text-zinc-200">{a.summary}</p>
                  <p className="mt-0.5 text-zinc-500">
                    {a.actor} · <span title={formatDate(a.created_at, true)}>{timeAgo(a.created_at)}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* URL imports */}
        {imports.length > 0 && (
          <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <Link2 size={15} /> Imports from a link
            </h2>
            <ul className="mt-3 space-y-2.5">
              {imports.map((j, i) => (
                <li key={i} className="text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="capitalize text-zinc-300">
                      {j.content_type === "episode" ? "Episode " : ""}
                      {j.field}
                    </span>
                    <ImportStatus status={j.status} />
                  </div>
                  {j.message && <p className="mt-0.5 text-red-300/80">{j.message}</p>}
                  <p className="mt-0.5 text-zinc-600">{formatDate(j.at, true)}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function Checklist({ title, tone, items }) {
  return (
    <div className="mt-4">
      <p className={`mb-2 text-[11px] font-semibold uppercase tracking-wider ${tone === "required" ? "text-amber-300/90" : "text-zinc-500"}`}>{title}</p>
      <ul className="space-y-2">
        {items.map((m) => (
          <li key={m.key} className="flex gap-2.5 text-sm">
            <CircleAlert size={15} className={`mt-0.5 shrink-0 ${tone === "required" ? "text-amber-400" : "text-zinc-600"}`} />
            <span>
              <span className="text-zinc-200">{m.label}</span>
              <span className="text-zinc-500"> — {m.hint}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ImportStatus({ status }) {
  const cfg = {
    ready: ["Done", "text-emerald-400"],
    done: ["Done", "text-emerald-400"],
    pending: ["Processing", "text-amber-300"],
    failed: ["Failed", "text-red-400"],
  }[status] || [status, "text-zinc-400"];
  return <span className={`text-[11px] font-medium ${cfg[1]}`}>{cfg[0]}</span>;
}

/* -------------------------------------------------------------------- */
/* History                                                              */
/* -------------------------------------------------------------------- */

const FILTERS = [
  ["", "Everything"],
  ["assets", "Files & episodes"],
];

export function TitleHistory({ type, id, version }) {
  const [kind, setKind] = useState("");
  const [pages, setPages] = useState({ key: null, rows: [], meta: null });
  const [loadingMore, setLoadingMore] = useState(false);
  const key = `${type}:${id}:${version}:${kind}`;

  useEffect(() => {
    let cancelled = false;
    getTitleActivity(type, id, { kind: kind || undefined })
      .then((res) => !cancelled && setPages({ key, rows: res.data, meta: res.meta }))
      .catch(() => !cancelled && setPages({ key, rows: [], meta: null, error: true }));
    return () => {
      cancelled = true;
    };
  }, [type, id, kind, key]);

  const loading = pages.key !== key;

  const more = async () => {
    setLoadingMore(true);
    try {
      const res = await getTitleActivity(type, id, { page: pages.meta.page + 1, kind: kind || undefined });
      setPages((p) => ({ ...p, rows: [...p.rows, ...res.data], meta: res.meta }));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
          <History size={15} /> History
        </h2>
        <div className="flex gap-1">
          {FILTERS.map(([v, l]) => (
            <button
              key={v || "all"}
              onClick={() => setKind(v)}
              className={`rounded-full px-3 py-1 text-xs ${kind === v ? "bg-[#272727] text-white" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-4">
          <PanelSkeleton />
        </div>
      ) : pages.error ? (
        <p className="mt-4 text-sm text-red-400">Couldn&apos;t load the history.</p>
      ) : pages.rows.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">Nothing recorded yet. Changes made from now on appear here.</p>
      ) : (
        <ol className="relative mt-5 space-y-5 border-l border-[#2c2c2c] pl-5">
          {pages.rows.map((a) => (
            <li key={a.id} className="relative">
              <span
                className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full ${
                  a.actor_type === "admin" ? "bg-amber-400" : a.actor_type === "system" ? "bg-zinc-500" : "bg-red-500"
                }`}
              />
              <p className="text-sm text-zinc-200">{a.summary}</p>
              <Details a={a} />
              <p className="mt-1 text-xs text-zinc-500">
                {a.actor} · {formatDate(a.created_at, true)}
              </p>
            </li>
          ))}
        </ol>
      )}

      {pages.meta && pages.meta.page < pages.meta.last_page && (
        <button
          onClick={more}
          disabled={loadingMore}
          className="mt-5 flex items-center gap-2 rounded-full border border-[#303030] px-4 py-1.5 text-xs text-zinc-300 hover:border-zinc-500 disabled:opacity-50"
        >
          {loadingMore && <Loader2 size={12} className="animate-spin" />} Show older
        </button>
      )}
    </div>
  );
}

function Details({ a }) {
  const d = a.details || {};
  if (d.reason || d.notes) {
    return <p className="mt-1 rounded-lg bg-[#121212] px-3 py-2 text-xs text-zinc-300">{d.reason || d.notes}</p>;
  }
  if (d.fields && a.event === "metadata_updated" && d.fields.length > 6) {
    return <p className="mt-1 text-xs text-zinc-500">{d.fields.join(", ")}</p>;
  }
  if (d.previous || d.current) {
    // Only image assets carry URLs here (the server strips video/trailer locations).
    return (
      <div className="mt-2 flex items-center gap-3">
        {d.previous && <Thumb url={d.previous} label="Before" />}
        {d.current && <Thumb url={d.current} label="After" />}
      </div>
    );
  }
  return null;
}

function Thumb({ url, label }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="group text-center">
      <span
        className="block h-16 w-12 rounded bg-[#272727] bg-cover bg-center ring-1 ring-white/5 group-hover:ring-white/20"
        style={{ backgroundImage: `url(${url})` }}
      />
      <span className="mt-1 block text-[10px] text-zinc-500">{label}</span>
    </a>
  );
}

function PanelSkeleton() {
  return (
    <div className="animate-pulse space-y-3">
      <div className="h-24 rounded-xl bg-[#181818]" />
      <div className="h-40 rounded-xl bg-[#181818]" />
    </div>
  );
}
