"use client";

import { Archive, CalendarClock, CheckCircle2, Clock, FileEdit, PencilLine, XCircle } from "lucide-react";

/** Partner-facing names and styling for every title status. */
export const STATUS = {
  draft: { label: "Draft", icon: FileEdit, cls: "bg-zinc-800/60 text-zinc-300 border-zinc-700/50" },
  pending_review: { label: "In review", icon: Clock, cls: "bg-amber-950/60 text-amber-300 border-amber-800/50" },
  changes_requested: { label: "Changes requested", icon: PencilLine, cls: "bg-orange-950/60 text-orange-300 border-orange-800/50" },
  rejected: { label: "Not approved", icon: XCircle, cls: "bg-red-950/60 text-red-300 border-red-800/50" },
  scheduled: { label: "Scheduled", icon: CalendarClock, cls: "bg-blue-950/60 text-blue-300 border-blue-800/50" },
  published: { label: "Live", icon: CheckCircle2, cls: "bg-emerald-950/60 text-emerald-300 border-emerald-800/50" },
  archived: { label: "Archived", icon: Archive, cls: "bg-zinc-900 text-zinc-500 border-zinc-800" },
};

export const TYPE_LABEL = { movie: "Movie", series: "Series", reel: "Drama" };

export function statusLabel(status) {
  return STATUS[status]?.label || String(status || "").replace(/_/g, " ");
}

export function StatusBadge({ status, title }) {
  const cfg = STATUS[status] || STATUS.draft;
  const Icon = cfg.icon;
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${cfg.cls}`}
    >
      <Icon size={11} />
      {statusLabel(status)}
    </span>
  );
}

/** Thin completeness bar with a percentage, coloured by readiness. */
export function CompletenessBar({ completeness, compact = false }) {
  if (!completeness) return null;
  const { score, ready } = completeness;
  const color = ready ? "bg-emerald-500" : score >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className={`flex items-center gap-2 ${compact ? "w-24" : "w-full"}`} title={ready ? "All required details are complete" : "Some required details are missing"}>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="w-8 text-right text-[11px] tabular-nums text-zinc-400">{score}%</span>
    </div>
  );
}

export function formatDate(iso, withTime = false) {
  if (!iso) return "—";
  const d = new Date(iso);
  return withTime
    ? d.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** "3 hours ago" style text for history lists. */
export function timeAgo(iso) {
  if (!iso) return "";
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  const units = [
    [60 * 60 * 24 * 365, "year"],
    [60 * 60 * 24 * 30, "month"],
    [60 * 60 * 24 * 7, "week"],
    [60 * 60 * 24, "day"],
    [60 * 60, "hour"],
    [60, "minute"],
  ];
  for (const [sec, name] of units) {
    if (s >= sec) {
      const n = Math.floor(s / sec);
      return `${n} ${name}${n > 1 ? "s" : ""} ago`;
    }
  }
  return "";
}
