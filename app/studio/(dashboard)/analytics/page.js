"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarRange, FileBarChart, Globe2, Layers, Lightbulb, MonitorSmartphone, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import { getAnalyticsInsights, getAnalyticsOverview } from "@/lib/api/distributorAnalytics";
import { TYPE_LABEL } from "@/Components/studio/library/status";
import TitleAnalytics, { Headline, ViewerNote } from "@/Components/studio/analytics/TitleAnalytics";
import { BarList, Card, DataTable, PeriodPicker, TrendChart } from "@/Components/studio/analytics/shared";
import AnalyticsAssistant from "@/Components/studio/ai/AnalyticsAssistant";
import { useAuth } from "@/context/AuthContext";

/**
 * Studio analytics (Studios Phase 5): catalogue performance, or one title
 * with ?type=&id=. Every figure comes from recorded views, watch time,
 * downloads and credited revenue.
 */
export default function StudioAnalyticsPage() {
  return (
    <Suspense fallback={null}>
      <StudioAnalytics />
    </Suspense>
  );
}

function StudioAnalytics() {
  const searchParams = useSearchParams();
  const type = searchParams.get("type");
  const id = searchParams.get("id");

  if (type && id) {
    return (
      <div className="mx-auto max-w-[1600px] space-y-6 text-zinc-100">
        <div className="flex items-center gap-3">
          <Link href="/studio/analytics" className="rounded-full p-1.5 text-zinc-400 hover:bg-[#272727]" aria-label="Back to catalogue analytics">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-xl font-bold">Title analytics</h1>
            <Link href={`/studio/content/details?type=${type}&id=${id}`} className="text-xs text-zinc-500 hover:text-red-400">
              Open the title
            </Link>
          </div>
        </div>
        <TitleAnalytics type={type} id={id} />
      </div>
    );
  }

  return <CatalogueAnalytics />;
}

const TITLE_COLUMNS = [
  { key: "label", label: "Title", format: "text" },
  { key: "views", label: "Views", format: "int" },
  { key: "unique_viewers", label: "Viewers", format: "int" },
  { key: "watch_seconds", label: "Watch time", format: "duration" },
  { key: "completion_rate", label: "Completion", format: "pct" },
  { key: "revenue", label: "Revenue", format: "money" },
];

function CatalogueAnalytics() {
  const { can } = useAuth();
  const [period, setPeriod] = useState({ days: 28 });
  const [state, setState] = useState(null);
  const [insights, setInsights] = useState(null);
  const key = JSON.stringify(period);

  useEffect(() => {
    let cancelled = false;
    getAnalyticsOverview(period)
      .then((data) => !cancelled && setState({ key, data }))
      .catch((err) => !cancelled && setState({ key, error: err.message || "Couldn't load analytics." }));
    return () => {
      cancelled = true;
    };
  }, [period, key]);

  useEffect(() => {
    let cancelled = false;
    getAnalyticsInsights()
      .then((res) => !cancelled && setInsights(res.data || []))
      .catch(() => !cancelled && setInsights([]));
    return () => {
      cancelled = true;
    };
  }, []);

  const d = state?.data;
  const loading = state?.key !== key;
  const titleRows = (list) => list.map((t) => ({ ...t, label: t.title }));
  const href = (r) => `/studio/analytics?type=${r.type}&id=${r.id}`;

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 text-zinc-100">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="mt-1 text-xs text-zinc-400">How your catalogue is performing{d ? ` · ${d.period.from} to ${d.period.to}` : ""}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PeriodPicker value={period} onChange={setPeriod} />
          <Link href="/studio/analytics/reports" className="flex items-center gap-2 rounded-full border border-zinc-700 bg-[#272727] px-4 py-2 text-xs font-semibold hover:bg-[#383838]">
            <FileBarChart size={14} /> Report builder
          </Link>
        </div>
      </div>

      {state?.error && <div className="rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">{state.error}</div>}
      {!d && !state?.error && <div className="h-96 animate-pulse rounded-xl bg-[#181818]" />}

      {can("ai.use") && <AnalyticsAssistant />}

      {insights?.length > 0 && (
        <Card title="Observations from the last 28 days" icon={Lightbulb}>
          <ul className="space-y-2">
            {insights.map((i, n) => (
              <li key={n} className="flex gap-2.5 text-sm">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i.tone === "positive" ? "bg-emerald-400" : i.tone === "attention" ? "bg-amber-400" : "bg-zinc-500"}`} aria-hidden />
                <span className="text-zinc-300">
                  {i.text}{" "}
                  {i.title && (
                    <Link href={href({ type: i.title.type, id: i.title.id })} className="text-xs text-red-400 hover:text-red-300">
                      View
                    </Link>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-zinc-600">These describe what the numbers show. They don&apos;t explain why.</p>
        </Card>
      )}

      {d && (
        <div className={`space-y-6 ${loading ? "opacity-60" : ""}`}>
          {d.title_count === 0 ? (
            <p className="rounded-xl border border-[#272727] bg-[#181818] p-6 text-sm text-zinc-400">Add a title to start seeing analytics.</p>
          ) : (
            <>
              <Headline totals={d.totals} previous={d.previous} currency={d.currency} />

              <div className="grid gap-6 lg:grid-cols-3">
                <Card title="Views" icon={TrendingUp}>
                  <TrendChart data={d.daily} dataKey="views" label="Views" />
                </Card>
                <Card title="Watch time" icon={TrendingUp}>
                  <TrendChart data={d.daily} dataKey="watch_seconds" label="Watch time" format="duration" />
                </Card>
                <Card title="Revenue credited" icon={TrendingUp}>
                  <TrendChart data={d.daily} dataKey="revenue" label="Revenue" format="money" currency={d.currency} />
                </Card>
              </div>

              <Card title="Last 12 months" icon={CalendarRange}>
                <TrendChart data={d.monthly} dataKey="views" xKey="month" label="Views" height={200} />
              </Card>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card title="Top titles" icon={Trophy}>
                  {d.top_titles.length ? <DataTable columns={TITLE_COLUMNS} rows={titleRows(d.top_titles)} currency={d.currency} rowHref={href} /> : <p className="text-xs text-zinc-500">No views in this period.</p>}
                </Card>
                <Card title="Fewest views among live titles" icon={TrendingDown}>
                  {d.underperforming.length ? (
                    <DataTable columns={TITLE_COLUMNS} rows={titleRows(d.underperforming)} currency={d.currency} rowHref={href} />
                  ) : (
                    <p className="text-xs text-zinc-500">Shown once you have at least three published titles.</p>
                  )}
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <Card title="By content type" icon={Layers}>
                  <DataTable
                    columns={[
                      { key: "label", label: "Type", format: "text" },
                      { key: "titles", label: "Titles", format: "int" },
                      { key: "views", label: "Views", format: "int" },
                      { key: "watch_seconds", label: "Watch time", format: "duration" },
                      { key: "revenue", label: "Revenue", format: "money" },
                    ]}
                    rows={d.by_type.map((t) => ({ ...t, key: t.type, label: TYPE_LABEL[t.type] || t.type }))}
                    currency={d.currency}
                  />
                </Card>
                <Card title="Countries" icon={Globe2}>
                  <BarList rows={d.by_country} />
                </Card>
                <Card title="Devices" icon={MonitorSmartphone}>
                  <BarList rows={d.by_device} />
                </Card>
              </div>

              <ViewerNote since={d.viewer_data_since} min={d.min_group_viewers} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
