"use client";

import { useEffect, useState } from "react";
import { Globe2, Info, ListOrdered, MonitorSmartphone, TrendingUp, Wallet } from "lucide-react";
import { getTitleReport } from "@/lib/api/distributorAnalytics";
import { BarList, Card, DataTable, PeriodPicker, StatTile, TrendChart, fmtDuration, fmtInt, fmtPct, useMoney } from "./shared";

/** Analytics for one title (Studios Phase 5, spec §8.2–8.3). */
export default function TitleAnalytics({ type, id }) {
  const money = useMoney();
  const [period, setPeriod] = useState({ days: 28 });
  const [state, setState] = useState(null); // { key, data } | { key, error }
  const key = JSON.stringify([type, id, period]);

  useEffect(() => {
    let cancelled = false;
    getTitleReport(type, id, period)
      .then((data) => !cancelled && setState({ key, data }))
      .catch((err) => !cancelled && setState({ key, error: err.message || "Couldn't load analytics." }));
    return () => {
      cancelled = true;
    };
  }, [type, id, period, key]);

  const loading = state?.key !== key;
  const d = state?.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-zinc-500">{d ? `${d.period.from} to ${d.period.to}, compared with ${d.previous_period.from} to ${d.previous_period.to}` : " "}</p>
        <PeriodPicker value={period} onChange={setPeriod} />
      </div>

      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      {!d && !state?.error && <div className="h-72 animate-pulse rounded-xl bg-[#181818]" />}

      {d && (
        <div className={`space-y-6 ${loading ? "opacity-60" : ""}`}>
          <Headline totals={d.totals} previous={d.previous} currency={d.currency} isReel={type === "reel"} />

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Views" icon={TrendingUp}>
              <TrendChart data={d.daily} dataKey="views" label="Views" />
            </Card>
            <Card title="Watch time" icon={TrendingUp}>
              <TrendChart data={d.daily} dataKey="watch_seconds" label="Watch time" format="duration" />
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card title="Countries" icon={Globe2}>
              <BarList rows={d.by_country} />
            </Card>
            <Card title="Devices" icon={MonitorSmartphone}>
              <BarList rows={d.by_device} />
            </Card>
            <Card title="Earning" icon={Wallet}>
              <dl className="space-y-2 text-xs">
                <Row k="In this period" v={money(d.totals.revenue, d.currency)} />
                <Row k="All time" v={money(d.lifetime_revenue, d.currency)} />
                <Row k="Rights" v={d.monetization ? `${d.monetization.media_rights.map((m) => m.toUpperCase()).join(", ") || "—"} · ${d.monetization.contract}` : "No approved rights"} />
                {d.monetization?.ends_at && <Row k="Licence ends" v={d.monetization.ends_at} />}
                <Row k="Rating" v={d.rating.average ? `${d.rating.average} / 5 (${fmtInt(d.rating.count)})` : "No ratings"} />
                <Row k="Streaming quality" v="Not recorded yet" />
              </dl>
            </Card>
          </div>

          <ViewerNote since={d.viewer_data_since} min={d.min_group_viewers} />

          {d.series && <SeriesSection series={d.series} />}
        </div>
      )}
    </div>
  );
}

export function Headline({ totals, previous, currency, isReel = false }) {
  const money = useMoney();
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
      <StatTile label="Views" value={totals.views} prev={previous?.views} display={fmtInt(totals.views)} />
      <StatTile label="Viewers" value={totals.unique_viewers} prev={previous?.unique_viewers} display={fmtInt(totals.unique_viewers)} />
      <StatTile label="Watch time" value={totals.watch_seconds} prev={previous?.watch_seconds} display={isReel && !totals.watch_seconds ? "Not tracked" : fmtDuration(totals.watch_seconds)} />
      <StatTile label="Avg. watched per view" value={totals.avg_watch_seconds} prev={previous?.avg_watch_seconds} display={fmtDuration(totals.avg_watch_seconds)} />
      <StatTile label="Completion" value={totals.completion_rate} prev={previous?.completion_rate} display={fmtPct(totals.completion_rate)} />
      <StatTile label="Repeat views" value={totals.repeat_views} prev={previous?.repeat_views} display={fmtInt(totals.repeat_views)} />
      <StatTile label="Downloads" value={totals.downloads} prev={previous?.downloads} display={fmtInt(totals.downloads)} />
      <StatTile label="Revenue" value={totals.revenue} prev={previous?.revenue} display={money(totals.revenue, currency)} />
    </div>
  );
}

export function ViewerNote({ since, min }) {
  return (
    <p className="flex items-start gap-2 text-[11px] text-zinc-500">
      <Info size={13} className="mt-px shrink-0" />
      <span>
        {since ? `Country and device are recorded for views since ${since}; earlier views show as "Not recorded".` : "Country and device are recorded for new views only; none have been recorded yet."}{" "}
        Groups with fewer than {min} viewers are combined into &quot;Other&quot;, and viewers are never identified. A view counts once per profile per 24 hours.
      </span>
    </p>
  );
}

function SeriesSection({ series }) {
  if (!series.episodes.length) return null;
  return (
    <>
      <Card title="Seasons" icon={ListOrdered}>
        <DataTable
          columns={[
            { key: "label", label: "Season", format: "text" },
            { key: "episodes", label: "Episodes", format: "int" },
            { key: "viewers", label: "Viewers", format: "int" },
            { key: "watch_seconds", label: "Watch time", format: "duration" },
            { key: "completion_rate", label: "Reached last episode", format: "pct" },
            { key: "most_watched", label: "Most watched", format: "text" },
            { key: "least_watched", label: "Least watched", format: "text" },
          ]}
          rows={series.seasons.map((s) => ({ ...s, key: `s${s.season}`, label: `Season ${s.season}` }))}
        />
      </Card>
      <Card title="Episodes" icon={ListOrdered}>
        <DataTable
          columns={[
            { key: "label", label: "Episode", format: "text" },
            { key: "title", label: "Title", format: "text" },
            { key: "viewers", label: "Viewers", format: "int" },
            { key: "watch_seconds", label: "Watch time", format: "duration" },
            { key: "completion_rate", label: "Finished", format: "pct" },
            { key: "progression", label: "Still watching since E1", format: "pct" },
            { key: "drop_off", label: "Didn't watch the next one", format: "pct" },
          ]}
          rows={series.episodes.map((e) => ({ ...e, key: `e${e.id}` }))}
        />
        <p className="mt-3 text-[11px] text-zinc-500">
          From watch time records: a viewer watched any part of the episode in this period; &quot;Finished&quot; means at least 90% of its runtime.
          Episodes have no revenue of their own; revenue is credited to the series.
        </p>
      </Card>
    </>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-zinc-500">{k}</dt>
      <dd className="text-right text-zinc-200">{v}</dd>
    </div>
  );
}
