"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, Clock, Star, ArrowLeft } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  getCatalogAnalytics,
  getTitleAnalytics,
} from "@/lib/api/distributorAnalytics";
import { ApiError } from "@/lib/api/client";

const RANGES = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

export default function StudioAnalyticsPage() {
  return (
    <Suspense fallback={null}>
      <StudioAnalytics />
    </Suspense>
  );
}

function StudioAnalytics() {
  const searchParams = useSearchParams();
  const titleType = searchParams.get("type");
  const titleId = searchParams.get("id");
  const isTitleView = titleType && titleId;

  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting loading/error state for a fresh fetch triggered by day-range or title-view changes, not syncing from an external system.
    setLoading(true);
    setError(null);

    const request = isTitleView
      ? getTitleAnalytics(titleType, titleId, days)
      : getCatalogAnalytics(days);

    request
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled)
          setError(
            err instanceof ApiError ? err.message : "Couldn't load analytics.",
          );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [days, isTitleView, titleType, titleId]);

  const chartData = fillGaps(data?.daily, days);

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto text-zinc-100">
      <div className="flex items-center justify-between">
        <div>
          {isTitleView ? (
            <Link
              href="/studio/analytics"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 mb-1.5"
            >
              <ArrowLeft size={12} /> Back to catalog
            </Link>
          ) : null}
          <h1 className="text-2xl font-bold tracking-tight">
            {isTitleView ? "Title Analytics" : "Analytics"}
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            {isTitleView ? "This title only" : "Movies, series & drama"}
          </p>
        </div>
        <div className="flex gap-1 bg-[#181818] border border-[#272727] rounded-full p-1">
          {RANGES.map((r) => (
            <button
              key={r.days}
              onClick={() => setDays(r.days)}
              className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
                days === r.days
                  ? "bg-red-600 text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-950/30 border border-red-900/50 text-red-400 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div className="animate-pulse space-y-6">
          <div className="h-80 bg-[#181818] border border-[#272727] rounded-xl" />
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${isTitleView ? "lg:grid-cols-4" : ""} gap-4`}
          >
            <StatCard
              icon={Eye}
              label="Total views"
              value={(data?.totals.views ?? 0).toLocaleString()}
            />
            <StatCard
              icon={Clock}
              label="Watch time"
              value={`${data?.totals.watch_time_hours ?? 0} hrs`}
            />
            {isTitleView && (
              <>
                <StatCard
                  icon={Star}
                  label="Avg rating"
                  value={
                    data?.totals.avg_rating
                      ? `${data.totals.avg_rating} / 5`
                      : "No ratings yet"
                  }
                />
                <StatCard
                  icon={Eye}
                  label="Completion (approx.)"
                  value={
                    data?.totals.completion_rate_approx !== null &&
                    data?.totals.completion_rate_approx !== undefined
                      ? `${data.totals.completion_rate_approx}%`
                      : "—"
                  }
                />
              </>
            )}
          </div>

          <div className="bg-[#181818] border border-[#272727] rounded-xl p-5">
            <h2 className="text-sm font-semibold text-zinc-200 mb-4">
              Views over time
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#272727"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#71717a", fontSize: 11 }}
                    tickFormatter={(d) =>
                      new Date(d).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })
                    }
                    axisLine={{ stroke: "#272727" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#71717a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={32}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#1f1f1f",
                      border: "1px solid #3f3f3f",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "#d4d4d8" }}
                    labelFormatter={(d) =>
                      new Date(d).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="views"
                    stroke="#dc2626"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {!isTitleView && (
            <div className="bg-[#181818] border border-[#272727] rounded-xl p-5">
              <h2 className="text-sm font-semibold text-zinc-200 mb-4">
                Top titles
              </h2>

              {!data?.top_titles?.length ? (
                <p className="text-xs text-zinc-500 py-6 text-center">
                  No views yet in this range.
                </p>
              ) : (
                <div className="space-y-2">
                  {data.top_titles.map((t) => (
                    <Link
                      key={t.type + t.id}
                      href={`/studio/content/details?type=${t.type}&id=${t.id}`}
                      className="flex items-center justify-between bg-[#121212] border border-[#272727] hover:border-[#3f3f3f] rounded-lg px-3 py-2.5 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-8 h-11 rounded bg-[#272727] bg-cover bg-center flex-shrink-0"
                          style={
                            t.poster_url
                              ? { backgroundImage: `url(${t.poster_url})` }
                              : undefined
                          }
                        />
                        <div className="min-w-0">
                          <div className="text-sm text-zinc-200 truncate">
                            {t.title}
                          </div>
                          <div className="text-[11px] text-zinc-500 capitalize">
                            {t.type}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-zinc-300 flex-shrink-0">
                        <Eye size={13} className="text-zinc-500" />
                        {t.views.toLocaleString()}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="bg-[#181818] border border-[#272727] rounded-xl px-5 py-4 flex items-center gap-4">
      <div className="w-10 h-10 rounded-full bg-red-600/10 flex items-center justify-center flex-shrink-0">
        <Icon size={18} className="text-red-500" />
      </div>
      <div>
        <div className="text-2xl font-bold leading-none">{value}</div>
        <div className="text-xs text-zinc-500 mt-1">{label}</div>
      </div>
    </div>
  );
}

/** Fill in zero-view days so the line chart doesn't skip gaps. */
function fillGaps(daily, days) {
  const byDate = new Map((daily || []).map((d) => [d.date, d.views]));
  const result = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    result.push({ date: key, views: byDate.get(key) || 0 });
  }

  return result;
}
