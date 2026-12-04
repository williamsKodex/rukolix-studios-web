"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart2,
  CalendarClock,
  CircleAlert,
  Eye,
  Link2,
  PencilLine,
  ShieldAlert,
  Star,
  Upload,
  Wallet,
  XCircle,
  FileCheck2,
} from "lucide-react";
import { getDashboardSummary } from "@/lib/api/distributorDashboard";
import { getRevenueSummary } from "@/lib/api/distributorRevenue";
import VerificationHub from "@/Components/studio/onboarding/VerificationHub";
import { StatusBadge, TYPE_LABEL, formatDate, timeAgo } from "@/Components/studio/library/status";
import { useCurrency } from "@/context/CurrencyContext";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/context/AuthContext";

const PERIODS = [
  { days: 7, label: "7 days", revenue: "7d" },
  { days: 28, label: "28 days", revenue: "28d" },
  { days: 90, label: "90 days", revenue: "90d" },
  { days: 365, label: "12 months", revenue: "1y" },
];

/*
 * Studios Phase 7: a team member without access to the catalogue gets a
 * short landing page with the areas they can open, instead of a dashboard
 * built from data they aren't allowed to see.
 */
export default function StudioDashboard() {
  const { can, access } = useAuth();
  if (can("content.view")) return <CatalogueDashboard />;

  const areas = [
    { perm: "analytics.view", href: "/studio/analytics", label: "Analytics" },
    { perm: "earnings.view", href: "/studio/monetization", label: "Earn" },
    { perm: "rights.view", href: "/studio/rights", label: "Rights" },
    { perm: "live.manage", href: "/studio/live", label: "Live" },
    { perm: "documents.view", href: "/studio/documents", label: "Documents" },
    { perm: "support.view", href: "/studio/support", label: "Support" },
    { perm: "team.view", href: "/studio/team", label: "Team" },
    { perm: null, href: "/studio/notifications", label: "Notifications" },
  ].filter((a) => !a.perm || can(a.perm));

  return (
    <div className="mx-auto max-w-[900px] space-y-6 text-zinc-100">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome{access?.member?.name ? `, ${access.member.name}` : ""}</h1>
        <p className="mt-1 text-xs text-zinc-400">
          You&apos;re signed in to {access?.account?.name} as {access?.member?.role_label}. These are the areas you can use.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {areas.map((a) => (
          <Link key={a.href} href={a.href} className="rounded-xl border border-[#272727] bg-[#181818] px-5 py-4 text-sm font-medium hover:bg-[#1f1f1f]">
            {a.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function CatalogueDashboard() {
  const [days, setDays] = useState(28);
  const [state, setState] = useState(null); // { days, summary?, revenue?, error? }

  useEffect(() => {
    let cancelled = false;
    const period = PERIODS.find((p) => p.days === days);

    Promise.all([
      getDashboardSummary({ days }),
      // Earnings are optional here: a 403 means monetisation is paused for
      // this account, which the Earn page explains.
      getRevenueSummary(period.revenue).catch(() => null),
    ])
      .then(([summary, revenue]) => {
        if (cancelled) return;
        // An API older than this dashboard (e.g. NEXT_PUBLIC_API_URL pointing at a
        // server without the Studios upgrade) returns a different shape.
        if (!summary?.attention || !summary?.by_status) {
          setState({ days, error: "The dashboard service is out of date. Please try again later." });
          return;
        }
        setState({ days, summary, revenue });
      })
      .catch((err) => !cancelled && setState({ days, error: err instanceof ApiError ? err.message : "Couldn't load your dashboard." }));

    return () => {
      cancelled = true;
    };
  }, [days]);

  const loading = !state || state.days !== days;
  const summary = state?.summary;

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 text-zinc-100">
      <VerificationHub />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Studio Dashboard</h1>
          <p className="mt-1 text-xs text-zinc-400">Your catalogue, what needs attention, and how it&apos;s doing</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-[#303030] p-0.5" role="group" aria-label="Reporting period">
            {PERIODS.map((p) => (
              <button
                key={p.days}
                onClick={() => setDays(p.days)}
                className={`rounded-full px-3 py-1.5 text-xs ${days === p.days ? "bg-[#272727] text-white" : "text-zinc-500 hover:text-zinc-300"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Link
            href="/studio/content?upload=1"
            className="flex items-center gap-2 rounded-full border border-zinc-700 bg-[#272727] px-4 py-2 text-xs font-semibold transition-colors hover:bg-[#383838]"
          >
            <Upload size={15} />
            Upload title
          </Link>
        </div>
      </div>

      {state?.error && <div className="rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">{state.error}</div>}

      {!summary ? (
        loading ? <DashboardSkeleton /> : null
      ) : (
        <div className={loading ? "space-y-6 opacity-60 transition-opacity" : "space-y-6 transition-opacity"}>
          <StatusStrip byStatus={summary.by_status} />
          <Attention summary={summary} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <NeedsWork rows={summary.needs_work} />
              <RecentActivity rows={summary.recent_activity} />
            </div>
            <div className="space-y-6">
              <EarningsCard revenue={state.revenue} days={days} />
              <PeriodCard period={summary.period} days={days} totals={summary.totals} topTitle={summary.top_title} />
              <ExpiringCard rows={summary.expiring_titles} />
              <LatestTitleCard title={summary.latest_title} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

const STRIP = [
  ["published", "Live"],
  ["scheduled", "Scheduled"],
  ["pending_review", "In review"],
  ["changes_requested", "Changes requested"],
  ["rejected", "Not approved"],
  ["draft", "Drafts"],
];

function StatusStrip({ byStatus = {} }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {STRIP.map(([status, label]) => (
        <Link
          key={status}
          href={`/studio/content?status=${status}`}
          className="flex items-center justify-between rounded-xl border border-[#272727] bg-[#181818] px-4 py-3 hover:border-[#3a3a3a]"
        >
          <div>
            <div className="text-lg font-semibold leading-none tabular-nums">{byStatus[status] ?? 0}</div>
            <div className="mt-1 text-[11px] text-zinc-500">{label}</div>
          </div>
          <StatusBadge status={status} />
        </Link>
      ))}
    </div>
  );
}

function Attention({ summary }) {
  const a = summary.attention;
  const cards = [
    { n: a.changes_requested, label: "need changes from Rukolix's review", icon: PencilLine, tone: "text-orange-300", href: "/studio/content?status=changes_requested" },
    { n: a.rejected, label: "not approved", icon: XCircle, tone: "text-red-400", href: "/studio/content?status=rejected" },
    { n: a.incomplete, label: "missing required details", icon: CircleAlert, tone: "text-amber-300", href: "/studio/content?readiness=incomplete" },
    { n: a.expiring_licences, label: "licences end within 30 days", icon: CalendarClock, tone: "text-amber-300", href: "/studio/rights?state=expiring" },
    { n: a.rights_changes_requested, label: "rights sent back by Rukolix", icon: FileCheck2, tone: "text-orange-300", href: "/studio/rights?state=attention" },
    { n: a.rights_missing, label: "live titles without approved rights", icon: FileCheck2, tone: "text-amber-300", href: "/studio/rights?state=none" },
    { n: a.imports_failed, label: "link imports failed", icon: Link2, tone: "text-red-400", href: "/studio/content/uploads" },
    { n: a.imports_processing, label: "link imports processing", icon: Link2, tone: "text-blue-300", href: "/studio/content/uploads" },
    { n: a.open_detections, label: "content detection alerts", icon: ShieldAlert, tone: "text-red-400", href: "/studio/copyright" },
  ].filter((c) => c.n > 0);

  if (!cards.length) {
    return (
      <div className="rounded-xl border border-emerald-900/40 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-300">
        Nothing needs your attention right now.
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-200">
        <AlertTriangle size={15} className="text-amber-400" /> Needs your attention
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ n, label, icon: Icon, tone, href }) => (
          <Link key={label} href={href} className="group flex items-center gap-3 rounded-xl border border-[#272727] bg-[#181818] px-4 py-3 hover:border-[#3a3a3a]">
            <Icon size={18} className={tone} />
            <p className="flex-1 text-sm text-zinc-300">
              <span className="mr-1 text-lg font-semibold tabular-nums text-zinc-100">{n}</span>
              {n === 1 ? label.replace(/^need /, "needs ").replace(/^licences end/, "licence ends") : label}
            </p>
            <ArrowRight size={14} className="text-zinc-600 group-hover:text-zinc-300" />
          </Link>
        ))}
      </div>
    </div>
  );
}

function titleHref(t) {
  return `/studio/content/details?type=${t.type}&id=${t.id}`;
}

function NeedsWork({ rows }) {
  return (
    <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-200">Titles to finish</h2>
        <Link href="/studio/content?readiness=incomplete" className="text-xs text-zinc-400 hover:text-white">
          See all
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-zinc-500">No drafts or returned titles. Everything is submitted or live.</p>
      ) : (
        <ul className="divide-y divide-[#272727]">
          {rows.map((t) => (
            <li key={`${t.type}:${t.id}`}>
              <Link href={titleHref(t)} className="flex items-center gap-3 py-3 hover:bg-white/[0.01]">
                <div className="h-12 w-9 flex-shrink-0 rounded bg-[#272727] bg-cover bg-center" style={t.poster_url ? { backgroundImage: `url(${t.poster_url})` } : undefined} />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm text-zinc-200">{t.title || "Untitled"}</p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-500">
                    {t.note ? `Rukolix: ${t.note}` : t.missing.length ? `Missing: ${t.missing.join(", ")}` : "Ready to submit"}
                  </p>
                </div>
                <StatusBadge status={t.status} />
                <span className={`w-10 text-right text-xs tabular-nums ${t.ready ? "text-emerald-400" : "text-zinc-400"}`}>{t.score}%</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RecentActivity({ rows }) {
  return (
    <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
      <h2 className="mb-4 text-sm font-semibold text-zinc-200">Recent activity</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-zinc-500">Changes to your titles will appear here.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((a) => (
            <li key={a.id} className="flex items-start justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="text-zinc-300">
                  <Link href={titleHref(a.subject)} className="font-medium text-zinc-100 hover:text-red-400">
                    {a.subject.title || "Untitled"}
                  </Link>{" "}
                  <span className="text-zinc-500">·</span> {a.summary}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  {TYPE_LABEL[a.subject.type]} · {a.actor}
                </p>
              </div>
              <span className="shrink-0 text-[11px] text-zinc-500" title={formatDate(a.created_at, true)}>
                {timeAgo(a.created_at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EarningsCard({ revenue, days }) {
  const { format } = useCurrency();
  const period = PERIODS.find((p) => p.days === days)?.label;

  return (
    <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
          <Wallet size={15} /> Earnings
        </h2>
        <Link href="/studio/monetization" className="text-xs text-zinc-400 hover:text-white">
          Earn
        </Link>
      </div>
      {!revenue ? (
        <p className="text-sm text-zinc-500">Earnings aren&apos;t available for this account right now. See Earn for details.</p>
      ) : (
        <div className="space-y-3 text-sm">
          <Row label={`Earned, last ${period}`} value={format(revenue.estimated_earnings)} />
          <Row label="Withdrawable now" value={format(revenue.withdrawable_balance ?? revenue.available_balance)} valueClass="text-emerald-400" />
          {Number(revenue.held_balance) > 0 && <Row label="On hold (review period)" value={format(revenue.held_balance)} />}
          {Number(revenue.pending) > 0 && <Row label="Withdrawals in progress" value={format(revenue.pending)} />}
          <Row label="Lifetime" value={format(revenue.lifetime_earnings)} />
        </div>
      )}
    </div>
  );
}

function PeriodCard({ period, days, totals, topTitle }) {
  const label = PERIODS.find((p) => p.days === days)?.label;
  return (
    <div className="rounded-xl border border-[#272727] bg-[#181818] p-5">
      <h2 className="text-sm font-semibold text-zinc-200">Catalogue</h2>
      <p className="mb-4 text-xs text-zinc-500">Activity in the last {label}</p>
      <div className="space-y-3 text-sm">
        <Row label="Titles created" value={period.created} />
        <Row label="Submitted for review" value={period.submitted} />
        <Row label="Went live" value={period.published} />
        <div className="border-t border-[#272727] pt-3" />
        <Row label="Titles in catalogue" value={totals.titles} />
        <Row label="Total views (all time)" value={(totals.views ?? 0).toLocaleString()} />
      </div>
      {topTitle && (
        <p className="mt-4 flex items-center gap-1.5 border-t border-[#272727] pt-3 text-xs text-zinc-400">
          <Star size={12} className="text-amber-400" />
          Most viewed: <span className="font-medium text-zinc-200">{topTitle.title || "Untitled"}</span> ({topTitle.views.toLocaleString()})
        </p>
      )}
      <Link href="/studio/analytics" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-[#272727] py-2 text-xs font-medium transition-colors hover:bg-[#383838]">
        <BarChart2 size={14} className="text-blue-400" /> Analytics
      </Link>
    </div>
  );
}

function ExpiringCard({ rows }) {
  if (!rows?.length) return null;
  return (
    <div className="rounded-xl border border-amber-900/40 bg-[#181818] p-5">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-200">
        <CalendarClock size={15} className="text-amber-300" /> Licences ending soon
      </h2>
      <ul className="space-y-2.5">
        {rows.map((t) => (
          <li key={`${t.type}:${t.id}`} className="flex items-center justify-between gap-3 text-sm">
            <Link href={titleHref(t)} className="line-clamp-1 text-zinc-200 hover:text-red-400">
              {t.title || "Untitled"}
            </Link>
            <span className="shrink-0 text-xs text-amber-300">{formatDate(t.available_until)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LatestTitleCard({ title }) {
  if (!title) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#272727] py-10 text-center">
        <Eye size={24} className="mb-2 text-zinc-600" />
        <p className="text-sm text-zinc-400">Nothing uploaded yet.</p>
        <Link href="/studio/content?upload=1" className="mt-2 text-xs text-red-500 hover:text-red-400">
          Upload your first title
        </Link>
      </div>
    );
  }
  return (
    <Link href={titleHref(title)} className="block overflow-hidden rounded-xl border border-[#272727] bg-[#181818] hover:border-[#3a3a3a]">
      <div className="relative aspect-video w-full bg-black bg-cover bg-center" style={title.poster_url ? { backgroundImage: `url(${title.poster_url})` } : undefined}>
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/20 to-transparent p-3">
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">Latest upload</span>
          <span className="line-clamp-1 text-sm font-semibold text-white">{title.title || "Untitled"}</span>
        </div>
      </div>
      <div className="flex items-center justify-between p-3">
        <span className="text-xs text-zinc-500">{TYPE_LABEL[title.type]}</span>
        <StatusBadge status={title.status} />
      </div>
    </Link>
  );
}

function Row({ label, value, valueClass = "text-zinc-200" }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-zinc-400">{label}</span>
      <span className={`font-semibold tabular-nums ${valueClass}`}>{value}</span>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-16 rounded-xl border border-[#272727] bg-[#181818]" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-80 rounded-xl border border-[#272727] bg-[#181818] lg:col-span-2" />
        <div className="h-80 rounded-xl border border-[#272727] bg-[#181818]" />
      </div>
    </div>
  );
}
