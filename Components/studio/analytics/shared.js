"use client";

import { useCallback, useState } from "react";
import { useCurrencyOptional } from "@/context/CurrencyContext";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

/* Studios Phase 5: shared analytics pieces. Every value shown comes from the API; nothing is estimated here. */

export const PERIODS = [
  { key: "7", label: "7 days", days: 7 },
  { key: "28", label: "28 days", days: 28 },
  { key: "90", label: "90 days", days: 90 },
  { key: "365", label: "12 months", days: 365 },
];

export const fmtInt = (n) => (n === null || n === undefined ? "—" : Number(n).toLocaleString());
export const fmtPct = (n) => (n === null || n === undefined ? "—" : `${n}%`);
export function fmtDuration(sec) {
  if (sec === null || sec === undefined) return "—";
  const s = Math.round(sec);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${s % 60}s`;
  const h = s / 3600;
  return h >= 100 ? `${Math.round(h).toLocaleString()} h` : `${Math.floor(h)}h ${Math.round((s % 3600) / 60)}m`;
}
export function fmtMoney(n, currency) {
  if (n === null || n === undefined) return "—";
  const v = Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return currency ? `${currency} ${v}` : v;
}
/**
 * Studios Phase 9: money in the partner's chosen currency. Returns
 * (amount, sourceCurrency) => string; amounts from the API are in NGN.
 */
export function useMoney() {
  const ctx = useCurrencyOptional();
  const formatFrom = ctx?.formatFrom;
  return useCallback((n, currency) => (n === null || n === undefined ? "—" : formatFrom ? formatFrom(n, currency) : fmtMoney(n, currency)), [formatFrom]);
}
export function fmtValue(v, format, currency, money = fmtMoney) {
  switch (format) {
    case "int":
      return fmtInt(v);
    case "pct":
      return fmtPct(v);
    case "pct_change":
      return v === null || v === undefined ? "—" : `${v > 0 ? "+" : ""}${v}%`;
    case "duration":
      return fmtDuration(v);
    case "money":
      return money(v, currency);
    default:
      return v ?? "—";
  }
}

/** Change against the previous period, as text and direction. Null when there is nothing to compare with. */
function change(now, prev) {
  if (now === null || now === undefined || prev === null || prev === undefined) return null;
  if (prev === 0) return now === 0 ? { dir: 0, text: "No change" } : null;
  const pct = ((now - prev) / prev) * 100;
  return { dir: Math.sign(Math.round(pct * 10)), text: `${pct > 0 ? "+" : ""}${pct.toFixed(1)}%` };
}

/** Period selector: preset lengths, or a custom date range. */
export function PeriodPicker({ value, onChange, maxDays = 731 }) {
  const [custom, setCustom] = useState(value.from ? { from: value.from, to: value.to } : null);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex rounded-full border border-[#303030] p-0.5" role="group" aria-label="Period">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            onClick={() => {
              setCustom(null);
              onChange({ days: p.days });
            }}
            className={`rounded-full px-3 py-1.5 text-xs ${!value.from && value.days === p.days ? "bg-[#272727] text-white" : "text-zinc-500 hover:text-zinc-300"}`}
          >
            {p.label}
          </button>
        ))}
        <button
          onClick={() => setCustom(custom || { from: "", to: "" })}
          className={`rounded-full px-3 py-1.5 text-xs ${value.from || custom ? "bg-[#272727] text-white" : "text-zinc-500 hover:text-zinc-300"}`}
        >
          Custom
        </button>
      </div>
      {custom && (
        <form
          className="flex items-center gap-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (custom.from && custom.to && custom.from <= custom.to) onChange({ from: custom.from, to: custom.to });
          }}
        >
          <input type="date" value={custom.from} onChange={(e) => setCustom({ ...custom, from: e.target.value })} className="rounded-lg border border-[#303030] bg-[#121212] px-2 py-1 text-xs text-zinc-200" aria-label="From" />
          <span className="text-xs text-zinc-500">to</span>
          <input type="date" value={custom.to} onChange={(e) => setCustom({ ...custom, to: e.target.value })} className="rounded-lg border border-[#303030] bg-[#121212] px-2 py-1 text-xs text-zinc-200" aria-label="To" />
          <button className="rounded-lg border border-zinc-700 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-800">Apply</button>
          <span className="sr-only">Up to {maxDays} days</span>
        </form>
      )}
    </div>
  );
}

/** A headline number with its change against the previous period. */
export function StatTile({ label, value, prev, display, hint, invert = false }) {
  const c = change(value, prev);
  const good = c && (invert ? c.dir < 0 : c.dir > 0);
  const bad = c && (invert ? c.dir > 0 : c.dir < 0);
  const Icon = !c || c.dir === 0 ? Minus : c.dir > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="rounded-xl border border-[#272727] bg-[#181818] p-4">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">{display}</p>
      {c ? (
        <p className={`mt-1 flex items-center gap-1 text-[11px] ${good ? "text-emerald-400" : bad ? "text-red-400" : "text-zinc-500"}`}>
          <Icon size={12} aria-hidden /> {c.text} <span className="text-zinc-500">vs previous period</span>
        </p>
      ) : (
        <p className="mt-1 text-[11px] text-zinc-600">{hint || "No earlier figure to compare"}</p>
      )}
    </div>
  );
}

/** One series over time: a 2px line with a light fill, one axis, hover tooltip. */
export function TrendChart({ data, dataKey, xKey = "date", label, format = "int", currency, height = 220 }) {
  const money = useMoney();
  const fmt = (v) => fmtValue(v, format, currency, money);
  const xFmt = (d) => {
    if (!d) return "";
    if (/^\d{4}-\d{2}$/.test(d)) return new Date(`${d}-01T00:00:00`).toLocaleDateString(undefined, { month: "short", year: "2-digit" });
    return new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  };
  const id = `fill-${dataKey}`;
  return (
    <div style={{ height }} role="img" aria-label={`${label} over time`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#262626" vertical={false} />
          <XAxis dataKey={xKey} tickFormatter={xFmt} tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tickFormatter={(v) => (format === "duration" ? `${Math.round(v / 3600)}h` : fmtInt(v))} tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} width={48} allowDecimals={false} />
          <Tooltip
            cursor={{ stroke: "#52525b", strokeWidth: 1 }}
            contentStyle={{ background: "#121212", border: "1px solid #303030", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "#a1a1aa" }}
            itemStyle={{ color: "#e4e4e7" }}
            labelFormatter={xFmt}
            formatter={(v) => [fmt(v), label]}
          />
          <Area type="monotone" dataKey={dataKey} stroke="#ef4444" strokeWidth={2} fill={`url(#${id})`} activeDot={{ r: 4, stroke: "#181818", strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Horizontal bars for one measure across groups (single hue; the numbers are written out). */
export function BarList({ rows, valueKey = "views", format = "int", empty = "No data for this period." }) {
  const max = Math.max(1, ...rows.map((r) => r[valueKey] || 0));
  if (!rows.length) return <p className="text-xs text-zinc-500">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.key} className="text-xs" title={`${r.label}: ${fmtValue(r[valueKey], format)}`}>
          <div className="flex justify-between gap-3">
            <span className={r.key === "unrecorded" || r.key === "other_small" ? "text-zinc-500" : "text-zinc-300"}>{r.label}</span>
            <span className="tabular-nums text-zinc-200">{fmtValue(r[valueKey], format)}</span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-[#232323]">
            <div className="h-1.5 rounded-full bg-red-500/80" style={{ width: `${Math.max(2, ((r[valueKey] || 0) / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Card({ title, icon: Icon, action, children, className = "" }) {
  return (
    <div className={`rounded-xl border border-[#272727] bg-[#181818] p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
            {Icon && <Icon size={15} />} {title}
          </h2>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

/** A simple table from API column definitions. */
export function DataTable({ columns, rows, currency, rowHref }) {
  const money = useMoney();
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[#272727] text-zinc-500">
            {columns.map((c) => (
              <th key={c.key} className={`px-3 py-2 font-medium ${c.format === "text" ? "" : "text-right"}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-b border-[#222] last:border-0 hover:bg-[#1f1f1f]">
              {columns.map((c, i) => {
                const text = fmtValue(r[c.key], c.format, currency, money);
                const href = i === 0 && rowHref ? rowHref(r) : null;
                return (
                  <td key={c.key} className={`px-3 py-2 ${c.format === "text" ? "text-zinc-200" : "text-right tabular-nums text-zinc-300"}`}>
                    {href ? (
                      <a href={href} className="hover:text-red-400">
                        {text}
                      </a>
                    ) : (
                      text
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
