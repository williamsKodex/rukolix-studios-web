"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart2,
  Upload,
  Eye,
  Clock,
  FileEdit,
  XCircle,
  CheckCircle2,
  Star,
} from "lucide-react";
import { getDashboardSummary } from "@/lib/api/distributorDashboard";
import VerificationHub from "@/Components/studio/onboarding/VerificationHub";
import { ApiError } from "@/lib/api/client";

export default function StudioDashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getDashboardSummary()
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Couldn't load your dashboard.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto text-zinc-100">
      <VerificationHub />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Studio Dashboard</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Your content performance & catalog overview
          </p>
        </div>
        <Link
          href="/studio/content"
          className="flex items-center gap-2 bg-[#272727] hover:bg-[#383838] text-xs font-semibold py-2 px-4 rounded-full border border-zinc-700 transition-colors"
        >
          <Upload size={16} />
          <span>Upload Title</span>
        </Link>
      </div>

      {error && (
        <div className="bg-red-950/30 border border-red-900/50 text-red-400 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <StatusChips totals={summary?.totals} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <LatestTitleCard title={summary?.latest_title} />
            <CatalogPerformanceCard totals={summary?.totals} topTitle={summary?.top_title} />

            <div className="space-y-6">
              <div className="bg-[#181818] border border-[#272727] rounded-xl p-5">
                <h2 className="text-sm font-semibold text-zinc-200 mb-4">
                  Production & Distribution News
                </h2>
                <div className="space-y-4 text-sm divide-y divide-[#272727]">
                  <div className="pt-2 first:pt-0">
                    <p className="text-zinc-300 font-medium hover:text-red-400 cursor-pointer">
                      Updating 4K HDR master encoding specs
                    </p>
                  </div>
                  <div className="pt-3">
                    <p className="text-zinc-300 font-medium hover:text-red-400 cursor-pointer">
                      Regional content distribution policy expansion
                    </p>
                  </div>
                  <div className="pt-3">
                    <p className="text-zinc-300 font-medium hover:text-red-400 cursor-pointer">
                      Producer royalty and licensing clearance updates
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-[#181818] border border-[#272727] rounded-xl p-5">
                <h2 className="text-sm font-semibold text-zinc-200 mb-1">
                  Audience Reviews
                </h2>
                <p className="text-xs text-zinc-500">Coming soon.</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatusChips({ totals }) {
  const chips = [
    { label: "Published", value: totals?.published ?? 0, icon: CheckCircle2, tone: "text-emerald-400" },
    { label: "Pending review", value: totals?.pending_review ?? 0, icon: Clock, tone: "text-amber-400" },
    { label: "Draft", value: totals?.draft ?? 0, icon: FileEdit, tone: "text-zinc-400" },
    { label: "Rejected", value: totals?.rejected ?? 0, icon: XCircle, tone: "text-red-400" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {chips.map(({ label, value, icon: Icon, tone }) => (
        <div
          key={label}
          className="bg-[#181818] border border-[#272727] rounded-xl px-4 py-3 flex items-center gap-3"
        >
          <Icon size={18} className={tone} />
          <div>
            <div className="text-lg font-semibold leading-none">{value}</div>
            <div className="text-[11px] text-zinc-500 mt-1">{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function LatestTitleCard({ title }) {
  return (
    <div className="bg-[#181818] border border-[#272727] rounded-xl p-5 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-sm font-semibold text-zinc-200">Latest Title</h2>
          {title && (
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-medium border capitalize ${statusBadgeClasses(
                title.status
              )}`}
            >
              {title.status.replace("_", " ")}
            </span>
          )}
        </div>

        {!title ? (
          <EmptyState />
        ) : (
          <>
            <div
              className="relative aspect-video w-full bg-black rounded-lg overflow-hidden border border-[#272727] flex items-center justify-center mb-4 bg-cover bg-center"
              style={title.poster_url ? { backgroundImage: `url(${title.poster_url})` } : undefined}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-3">
                <span className="text-sm font-semibold text-white line-clamp-1">
                  {title.title || "Untitled"}
                </span>
                <span className="text-[11px] text-zinc-400 capitalize">{title.type}</span>
              </div>
            </div>

            <div className="space-y-3 py-3 text-sm">
              <Row label="Views" value={title.views.toLocaleString()} />
              <Row
                label="Completion rate (approx.)"
                value={title.completion_rate_approx !== null ? `${title.completion_rate_approx}%` : "—"}
              />
              <Row
                label="Rating"
                value={title.rating !== null ? `${title.rating.toFixed(1)} / 5.0` : "No ratings yet"}
                valueClass={title.rating !== null ? "text-emerald-400" : ""}
              />
            </div>
          </>
        )}
      </div>

      {title && (
        <div className="pt-4 border-t border-[#272727] flex items-center gap-2">
          <Link
            href={`/studio/analytics?type=${title.type}&id=${title.id}`}
            className="flex-1 flex items-center justify-center gap-2 bg-[#272727] hover:bg-[#383838] text-xs font-medium py-2 rounded-full transition-colors"
          >
            <BarChart2 size={14} className="text-blue-400" />
            <span>Title Analytics</span>
          </Link>
        </div>
      )}
    </div>
  );
}

function CatalogPerformanceCard({ totals, topTitle }) {
  return (
    <div className="bg-[#181818] border border-[#272727] rounded-xl p-5 flex flex-col justify-between">
      <div>
        <h2 className="text-sm font-semibold text-zinc-200 mb-1">Catalog Performance</h2>
        <p className="text-xs text-zinc-400 mb-4">Across your whole catalog</p>
        <div className="text-4xl font-bold text-zinc-100 mb-6 flex items-baseline gap-2">
          <span>{(totals?.views ?? 0).toLocaleString()}</span>
          <span className="text-xs font-normal text-zinc-400">total views</span>
        </div>

        <div className="space-y-4 border-t border-[#272727] pt-4">
          <div className="flex justify-between items-center text-sm">
            <span className="text-zinc-400">Titles uploaded</span>
            <span className="font-semibold text-zinc-200">{totals?.titles ?? 0}</span>
          </div>
        </div>

        {topTitle && (
          <div className="border-t border-[#272727] pt-4 mt-4">
            <span className="text-xs font-medium text-zinc-300 flex items-center gap-1.5 mb-1">
              <Star size={12} className="text-amber-400" />
              Top Performing Title
            </span>
            <span className="text-xs text-zinc-400 font-semibold">
              {topTitle.title || "Untitled"} ({topTitle.views.toLocaleString()} views)
            </span>
          </div>
        )}
      </div>

      <Link
        href="/studio/analytics"
        className="w-full text-center bg-[#272727] hover:bg-[#383838] text-xs font-medium py-2 rounded-full transition-colors mt-6"
      >
        View Deep Analytics
      </Link>
    </div>
  );
}

function Row({ label, value, valueClass = "text-zinc-200" }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-zinc-400">{label}</span>
      <span className={`font-semibold ${valueClass}`}>{value}</span>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 border border-dashed border-[#272727] rounded-lg">
      <Eye size={24} className="text-zinc-600 mb-2" />
      <p className="text-sm text-zinc-400">Nothing uploaded yet.</p>
      <Link
        href="/studio/content"
        className="text-xs text-red-500 hover:text-red-400 mt-2"
      >
        Upload your first title
      </Link>
    </div>
  );
}

function statusBadgeClasses(status) {
  switch (status) {
    case "published":
    case "scheduled":
      return "bg-emerald-950/60 text-emerald-400 border-emerald-800/50";
    case "pending_review":
      return "bg-amber-950/60 text-amber-400 border-amber-800/50";
    case "rejected":
      return "bg-red-950/60 text-red-400 border-red-800/50";
    default:
      return "bg-zinc-800/60 text-zinc-400 border-zinc-700/50";
  }
}

function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {[0, 1, 2].map((i) => (
        <div key={i} className="bg-[#181818] border border-[#272727] rounded-xl p-5 h-64" />
      ))}
    </div>
  );
}
