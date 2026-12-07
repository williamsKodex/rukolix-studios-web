"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, Download, FileText, Loader2, Play, Search, Trash2 } from "lucide-react";
import {
  deleteSavedReport,
  exportReport,
  getAnalyticsOptions,
  listSavedReports,
  runReport,
  saveReport,
} from "@/lib/api/distributorAnalytics";
import { TYPE_LABEL } from "@/Components/studio/library/status";
import { Card, DataTable, TrendChart, fmtDuration, fmtInt, fmtPct, useMoney } from "@/Components/studio/analytics/shared";

/* Studios Phase 5: the advanced report builder (spec §8.4). */

const iso = (d) => d.toISOString().slice(0, 10);
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return iso(d);
};
const lengthOf = (from, to) => Math.round((new Date(`${to}T00:00:00`) - new Date(`${from}T00:00:00`)) / 86400000) + 1;

function compareDates(mode, from, to, custom) {
  if (mode === "previous") {
    const len = lengthOf(from, to);
    const end = new Date(`${from}T00:00:00`);
    end.setDate(end.getDate() - 1);
    const start = new Date(end);
    start.setDate(start.getDate() - (len - 1));
    return { compare_from: iso(start), compare_to: iso(end) };
  }
  if (mode === "year") {
    const shift = (s) => {
      const d = new Date(`${s}T00:00:00`);
      d.setFullYear(d.getFullYear() - 1);
      return iso(d);
    };
    return { compare_from: shift(from), compare_to: shift(to) };
  }
  if (mode === "custom" && custom.from && custom.to) return { compare_from: custom.from, compare_to: custom.to };
  return {};
}

const EMPTY = {
  from: daysAgo(27),
  to: daysAgo(0),
  compare: "previous",
  compareCustom: { from: "", to: "" },
  group_by: "title",
  types: [],
  titles: [],
  genre_id: "",
  production_company: "",
  monetization: "",
  country: "",
  device: "",
};

/** The API definition from the form. */
function definitionOf(f) {
  const def = { from: f.from, to: f.to, group_by: f.group_by, ...compareDates(f.compare, f.from, f.to, f.compareCustom) };
  if (f.types.length) def.types = f.types;
  if (f.titles.length) def.titles = f.titles;
  ["genre_id", "production_company", "monetization", "country", "device"].forEach((k) => {
    if (f[k]) def[k] = f[k];
  });
  return def;
}

/** Back from a saved definition to the form. */
function formOf(config) {
  let compare = "none";
  if (config.compare_previous) compare = "previous";
  else if (config.compare_from) compare = "custom";
  return {
    ...EMPTY,
    ...config,
    compare,
    compareCustom: { from: config.compare_from || "", to: config.compare_to || "" },
    types: config.types || [],
    titles: config.titles || [],
  };
}

export default function ReportBuilderPage() {
  const [options, setOptions] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [result, setResult] = useState(null); // { data } | { error }
  const [running, setRunning] = useState(false);
  const [busyExport, setBusyExport] = useState(null);
  const [saved, setSaved] = useState(null);
  const [saving, setSaving] = useState(null); // dialog state
  const [titleSearch, setTitleSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    getAnalyticsOptions().then((o) => !cancelled && setOptions(o)).catch(() => !cancelled && setOptions({ error: true }));
    listSavedReports().then((r) => !cancelled && setSaved(r.data || [])).catch(() => !cancelled && setSaved([]));
    return () => {
      cancelled = true;
    };
  }, []);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const toggle = (k, v) => setForm((f) => ({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] }));

  async function run(f = form) {
    setRunning(true);
    try {
      setResult({ data: await runReport(definitionOf(f)) });
    } catch (err) {
      const first = err?.data?.errors ? Object.values(err.data.errors)[0]?.[0] : null;
      setResult({ error: first || err.message || "Couldn't run the report." });
    } finally {
      setRunning(false);
    }
  }

  async function doExport(format) {
    setBusyExport(format);
    try {
      await exportReport(definitionOf(form), format, saving?.name || "report");
    } catch (err) {
      setResult((r) => ({ ...r, exportError: err.message }));
    } finally {
      setBusyExport(null);
    }
  }

  async function doSave() {
    const def = definitionOf(form);
    const config = { ...def, rolling: saving.rolling, range_days: lengthOf(form.from, form.to), compare_previous: form.compare === "previous" };
    try {
      const res = await saveReport({ id: saving.id, name: saving.name, config, schedule: saving.schedule, scheduleEmail: saving.email });
      setSaved((list) => [res.report, ...(list || []).filter((r) => r.id !== res.report.id)]);
      setSaving(null);
    } catch (err) {
      setSaving((s) => ({ ...s, error: err?.data?.error || err.message || "Couldn't save." }));
    }
  }

  async function remove(id) {
    await deleteSavedReport(id).catch(() => {});
    setSaved((list) => list.filter((r) => r.id !== id));
  }

  function open(r) {
    // A rolling report is reopened on today's dates, with the same length.
    const cfg = { ...r.config };
    if (cfg.rolling && cfg.range_days) {
      cfg.to = daysAgo(0);
      cfg.from = daysAgo(cfg.range_days - 1);
    }
    const f = formOf(cfg);
    setForm(f);
    setSaving(null);
    run(f);
  }

  const titles = useMemo(() => {
    const list = options?.titles || [];
    const q = titleSearch.trim().toLowerCase();
    return q ? list.filter((t) => t.title.toLowerCase().includes(q)) : list;
  }, [options, titleSearch]);

  const d = result?.data;
  const needsSeries = ["season", "episode"].includes(form.group_by);

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 text-zinc-100">
      <div className="flex items-center gap-3">
        <Link href="/studio/analytics" className="rounded-full p-1.5 text-zinc-400 hover:bg-[#272727]" aria-label="Back to analytics">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-bold">Report builder</h1>
          <p className="text-xs text-zinc-500">Choose a period, filters and a grouping. Compare periods, save reports, export or schedule them.</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        {/* Definition */}
        <div className="space-y-4">
          {saved?.length > 0 && (
            <Card title="Saved reports" icon={Bookmark}>
              <ul className="space-y-1.5">
                {saved.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 text-xs">
                    <button onClick={() => open(r)} className="truncate text-left text-zinc-200 hover:text-red-400">
                      {r.name}
                    </button>
                    <span className="flex shrink-0 items-center gap-2 text-zinc-500">
                      {r.schedule && <span className="rounded-full border border-zinc-700 px-1.5 py-px text-[10px]">{r.schedule}</span>}
                      <button onClick={() => setSaving({ id: r.id, name: r.name, rolling: r.config.rolling ?? true, schedule: r.schedule || "", email: r.schedule_email || "" })} className="hover:text-zinc-200">
                        Edit
                      </button>
                      <button onClick={() => remove(r.id)} aria-label={`Delete ${r.name}`} className="hover:text-red-400">
                        <Trash2 size={13} />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card title="Report">
            <div className="space-y-4 text-xs">
              <Field label="Period">
                <div className="flex items-center gap-1.5">
                  <input type="date" value={form.from} max={form.to} onChange={(e) => set({ from: e.target.value })} className={INPUT} aria-label="From" />
                  <span className="text-zinc-500">to</span>
                  <input type="date" value={form.to} min={form.from} onChange={(e) => set({ to: e.target.value })} className={INPUT} aria-label="To" />
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {[[7, "7 days"], [28, "28 days"], [90, "90 days"], [365, "12 months"]].map(([n, l]) => (
                    <button key={n} onClick={() => set({ from: daysAgo(n - 1), to: daysAgo(0) })} className="rounded-full border border-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400 hover:text-zinc-200">
                      {l}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Compare with">
                <select value={form.compare} onChange={(e) => set({ compare: e.target.value })} className={INPUT}>
                  <option value="none">Nothing</option>
                  <option value="previous">The period before</option>
                  <option value="year">The same dates last year</option>
                  <option value="custom">Other dates…</option>
                </select>
                {form.compare === "custom" && (
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <input type="date" value={form.compareCustom.from} onChange={(e) => set({ compareCustom: { ...form.compareCustom, from: e.target.value } })} className={INPUT} aria-label="Compare from" />
                    <span className="text-zinc-500">to</span>
                    <input type="date" value={form.compareCustom.to} onChange={(e) => set({ compareCustom: { ...form.compareCustom, to: e.target.value } })} className={INPUT} aria-label="Compare to" />
                  </div>
                )}
              </Field>

              <Field label="Group by">
                <select value={form.group_by} onChange={(e) => set({ group_by: e.target.value })} className={INPUT}>
                  {(options?.groups || []).map((g) => (
                    <option key={g.key} value={g.key}>
                      {g.label}
                    </option>
                  ))}
                </select>
                {needsSeries && <p className="mt-1 text-[11px] text-amber-300">Select exactly one series below.</p>}
              </Field>

              <Field label="Content type">
                <div className="flex gap-3">
                  {["movie", "series", "reel"].map((t) => (
                    <label key={t} className="flex items-center gap-1.5 text-zinc-300">
                      <input type="checkbox" checked={form.types.includes(t)} onChange={() => toggle("types", t)} /> {TYPE_LABEL[t]}
                    </label>
                  ))}
                </div>
              </Field>

              <Field label={`Titles${form.titles.length ? ` (${form.titles.length} selected)` : " (all)"}`}>
                <div className="relative">
                  <Search size={13} className="absolute left-2 top-2 text-zinc-500" />
                  <input value={titleSearch} onChange={(e) => setTitleSearch(e.target.value)} placeholder="Search titles" className={`${INPUT} w-full pl-7`} />
                </div>
                <div className="mt-1.5 max-h-40 space-y-1 overflow-y-auto rounded-lg border border-[#262626] p-2">
                  {titles.map((t) => (
                    <label key={t.key} className="flex items-center gap-2 text-zinc-300">
                      <input type="checkbox" checked={form.titles.includes(t.key)} onChange={() => toggle("titles", t.key)} />
                      <span className="truncate">{t.title}</span>
                      <span className="ml-auto shrink-0 text-[10px] text-zinc-600">{TYPE_LABEL[t.type]}</span>
                    </label>
                  ))}
                  {options && !titles.length && <p className="text-zinc-500">No titles.</p>}
                </div>
                {form.titles.length > 0 && (
                  <button onClick={() => set({ titles: [] })} className="mt-1 text-[11px] text-zinc-500 hover:text-zinc-300">
                    Clear selection
                  </button>
                )}
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Genre">
                  <select value={form.genre_id} onChange={(e) => set({ genre_id: e.target.value })} className={INPUT}>
                    <option value="">Any</option>
                    {(options?.genres || []).map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Monetisation">
                  <select value={form.monetization} onChange={(e) => set({ monetization: e.target.value })} className={INPUT}>
                    <option value="">Any</option>
                    {(options?.monetization || []).map((m) => (
                      <option key={m.key} value={m.key}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Country">
                  <select value={form.country} onChange={(e) => set({ country: e.target.value })} className={INPUT}>
                    <option value="">Any</option>
                    {(options?.countries || []).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Device">
                  <select value={form.device} onChange={(e) => set({ device: e.target.value })} className={INPUT}>
                    <option value="">Any</option>
                    {(options?.devices || []).map((dv) => (
                      <option key={dv.key} value={dv.key}>
                        {dv.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              {(options?.production_companies || []).length > 0 && (
                <Field label="Production company">
                  <select value={form.production_company} onChange={(e) => set({ production_company: e.target.value })} className={INPUT}>
                    <option value="">Any</option>
                    {options.production_companies.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </Field>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button onClick={() => run()} disabled={running} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50">
                  {running ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />} Run report
                </button>
                <button onClick={() => setSaving({ name: "", rolling: true, schedule: "", email: "" })} className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800">
                  <Bookmark size={13} /> Save
                </button>
              </div>
            </div>
          </Card>
        </div>

        {/* Result */}
        <div className="min-w-0 space-y-4">
          {!result && (
            <div className="rounded-xl border border-dashed border-[#303030] p-10 text-center text-sm text-zinc-500">Set up a report and choose &quot;Run report&quot;.</div>
          )}
          {result?.error && <div className="rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">{result.error}</div>}
          {d && <ReportResult d={d} busyExport={busyExport} onExport={doExport} exportError={result.exportError} />}
        </div>
      </div>

      {saving && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setSaving(null)} />
          <div className="relative w-full max-w-md space-y-3 rounded-2xl border border-[#272727] bg-[#181818] p-5 text-xs">
            <h3 className="text-sm font-semibold">{saving.id ? "Update saved report" : "Save report"}</h3>
            <p className="text-zinc-500">Saves the current settings{saving.id ? " over this report" : ""}.</p>
            <Field label="Name">
              <input value={saving.name} maxLength={120} onChange={(e) => setSaving({ ...saving, name: e.target.value })} className={`${INPUT} w-full`} />
            </Field>
            <label className="flex items-center gap-2 text-zinc-300">
              <input type="checkbox" checked={saving.rolling} onChange={(e) => setSaving({ ...saving, rolling: e.target.checked })} />
              Keep the dates rolling (always the last {lengthOf(form.from, form.to)} days)
            </label>
            <Field label="Email it to me">
              <select value={saving.schedule} onChange={(e) => setSaving({ ...saving, schedule: e.target.value })} className={INPUT}>
                <option value="">Never</option>
                <option value="weekly">Every Monday</option>
                <option value="monthly">On the 1st of each month</option>
              </select>
            </Field>
            {saving.schedule && (
              <Field label="Send to (leave empty for your account email)">
                <input type="email" value={saving.email} onChange={(e) => setSaving({ ...saving, email: e.target.value })} className={`${INPUT} w-full`} />
              </Field>
            )}
            {saving.error && <p className="text-red-400">{saving.error}</p>}
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setSaving(null)} className="rounded-lg px-3 py-2 text-zinc-400 hover:text-zinc-200">
                Cancel
              </button>
              <button onClick={doSave} disabled={!saving.name.trim()} className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-500 disabled:opacity-50">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const INPUT = "rounded-lg border border-[#303030] bg-[#121212] px-2 py-1.5 text-xs text-zinc-200 focus:border-zinc-500 focus:outline-none";

function Field({ label, children }) {
  return (
    <div>
      <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">{label}</p>
      {children}
    </div>
  );
}

function ReportResult({ d, busyExport, onExport, exportError }) {
  const money = useMoney();
  const t = d.totals;
  const c = d.compare_totals;
  const timeChart = ["day", "month"].includes(d.group_by);
  const tiles = [
    ["Views", fmtInt(t.views), c && fmtInt(c.views)],
    ["Viewers", fmtInt(t.unique_viewers), c && fmtInt(c.unique_viewers)],
    ["Watch time", fmtDuration(t.watch_seconds), c && fmtDuration(c.watch_seconds)],
    ["Completion", fmtPct(t.completion_rate), c && fmtPct(c.completion_rate)],
    ["Downloads", fmtInt(t.downloads), c && fmtInt(c.downloads)],
    ["Revenue", t.revenue === null ? "Not split by viewer" : money(t.revenue, d.currency), c && (c.revenue === null ? "—" : money(c.revenue, d.currency))],
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-zinc-400">
          {d.period.from} to {d.period.to}
          {d.compare_period && ` · compared with ${d.compare_period.from} to ${d.compare_period.to}`} · {d.title_count} title(s) · by {d.group_label.toLowerCase()}
        </p>
        <div className="flex gap-2">
          {[["csv", "CSV", Download], ["xlsx", "Excel", Download], ["pdf", "PDF", FileText]].map(([f, l, Icon]) => (
            <button key={f} onClick={() => onExport(f)} disabled={!!busyExport} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50">
              {busyExport === f ? <Loader2 size={13} className="animate-spin" /> : <Icon size={13} />} {l}
            </button>
          ))}
        </div>
      </div>
      {exportError && <p className="text-xs text-red-400">{exportError}</p>}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
        {tiles.map(([label, now, prev]) => (
          <div key={label} className="rounded-xl border border-[#272727] bg-[#181818] p-3.5">
            <p className="text-[11px] text-zinc-500">{label}</p>
            <p className="mt-0.5 text-lg font-semibold">{now}</p>
            {prev !== null && prev !== undefined && prev !== false && <p className="text-[11px] text-zinc-500">Compared: {prev}</p>}
          </div>
        ))}
      </div>

      {timeChart && d.rows.length > 1 && (
        <Card title={`Views by ${d.group_label.toLowerCase()}`}>
          <TrendChart data={d.rows} dataKey="views" xKey={d.group_by === "day" ? "date" : "month"} label="Views" />
        </Card>
      )}

      <Card title={`By ${d.group_label.toLowerCase()}`} icon={FileText}>
        {d.rows.length ? (
          <DataTable columns={d.columns} rows={d.rows} currency={d.currency} rowHref={d.group_by === "title" ? (r) => `/studio/analytics?type=${r.type}&id=${r.id}` : null} />
        ) : (
          <p className="text-xs text-zinc-500">Nothing recorded for these settings.</p>
        )}
      </Card>

      {d.notes.length > 0 && (
        <ul className="space-y-1 text-[11px] text-zinc-500">
          {d.notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      )}
    </>
  );
}
