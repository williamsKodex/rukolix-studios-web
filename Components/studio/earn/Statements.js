"use client";

import { useEffect, useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";
import { getStatement, exportStatement } from "@/lib/api/distributorFinance";
import { Card, DataTable, useMoney } from "@/Components/studio/analytics/shared";

/* Studios Phase 6, spec §11.2 and §11.3: statements from the ledger, by month, quarter, year or custom dates. */

const KINDS = [
  ["titles", "Title statement"],
  ["catalogue", "Catalogue statement"],
  ["revenue_share", "Revenue-sharing statement"],
  ["withdrawals", "Withdrawal statement"],
];

const pad = (n) => String(n).padStart(2, "0");
const lastDay = (y, m) => new Date(y, m, 0).getDate(); // m is 1-12

function periodDates(p) {
  const y = Number(p.year);
  if (p.type === "month") {
    const [yy, mm] = p.month.split("-").map(Number);
    return { from: `${p.month}-01`, to: `${p.month}-${pad(lastDay(yy, mm))}` };
  }
  if (p.type === "quarter") {
    const first = (Number(p.quarter) - 1) * 3 + 1;
    return { from: `${y}-${pad(first)}-01`, to: `${y}-${pad(first + 2)}-${pad(lastDay(y, first + 2))}` };
  }
  if (p.type === "year") return { from: `${y}-01-01`, to: `${y}-12-31` };
  return { from: p.from, to: p.to };
}

const now = new Date();
const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
const INITIAL = {
  type: "month",
  month: `${lastMonth.getFullYear()}-${pad(lastMonth.getMonth() + 1)}`,
  quarter: String(Math.floor(now.getMonth() / 3) + 1),
  year: String(now.getFullYear()),
  from: `${now.getFullYear()}-01-01`,
  to: now.toISOString().slice(0, 10),
};
const INPUT = "rounded-lg border border-[#303030] bg-[#121212] px-2 py-1.5 text-xs text-zinc-200 focus:border-zinc-500 focus:outline-none";

export default function Statements() {
  const [period, setPeriod] = useState(INITIAL);
  const [kind, setKind] = useState("titles");
  const [state, setState] = useState({ key: null });
  const [busy, setBusy] = useState(null);
  const [exportError, setExportError] = useState(null);

  const dates = periodDates(period);
  const query = { ...dates, kind };
  const key = JSON.stringify(query);
  const valid = dates.from && dates.to && dates.from <= dates.to;

  useEffect(() => {
    if (!valid) return;
    let cancelled = false;
    const q = JSON.parse(key);
    getStatement(q)
      .then((data) => !cancelled && setState({ key, data }))
      .catch((err) => !cancelled && setState({ key, error: err?.message || "Couldn't load the statement." }));
    return () => {
      cancelled = true;
    };
  }, [key, valid]);

  const loading = valid && state.key !== key;
  const s = state.key === key ? state.data : null;

  async function doExport(format) {
    setBusy(format);
    setExportError(null);
    try {
      await exportStatement(query, format);
    } catch (err) {
      setExportError(err.message);
    } finally {
      setBusy(null);
    }
  }

  const years = Array.from({ length: 4 }, (_, i) => String(now.getFullYear() - i));
  const set = (patch) => setPeriod((p) => ({ ...p, ...patch }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-[#272727] bg-[#181818] p-4 text-xs">
        <label className="space-y-1">
          <span className="block text-[11px] uppercase tracking-wider text-zinc-500">Statement</span>
          <select value={kind} onChange={(e) => setKind(e.target.value)} className={INPUT}>
            {KINDS.map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="block text-[11px] uppercase tracking-wider text-zinc-500">Period</span>
          <select value={period.type} onChange={(e) => set({ type: e.target.value })} className={INPUT}>
            <option value="month">Monthly</option>
            <option value="quarter">Quarterly</option>
            <option value="year">Annual</option>
            <option value="custom">Custom dates</option>
          </select>
        </label>
        {period.type === "month" && <input type="month" aria-label="Month" value={period.month} onChange={(e) => e.target.value && set({ month: e.target.value })} className={INPUT} />}
        {period.type === "quarter" && (
          <select aria-label="Quarter" value={period.quarter} onChange={(e) => set({ quarter: e.target.value })} className={INPUT}>
            {["1", "2", "3", "4"].map((q) => (
              <option key={q} value={q}>
                Q{q}
              </option>
            ))}
          </select>
        )}
        {(period.type === "quarter" || period.type === "year") && (
          <select aria-label="Year" value={period.year} onChange={(e) => set({ year: e.target.value })} className={INPUT}>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        )}
        {period.type === "custom" && (
          <span className="flex items-center gap-1.5">
            <input type="date" aria-label="From" value={period.from} max={period.to} onChange={(e) => set({ from: e.target.value })} className={INPUT} />
            <span className="text-zinc-500">to</span>
            <input type="date" aria-label="To" value={period.to} min={period.from} onChange={(e) => set({ to: e.target.value })} className={INPUT} />
          </span>
        )}
        <div className="ml-auto flex gap-2">
          {[
            ["csv", "CSV"],
            ["pdf", "PDF"],
          ].map(([f, l]) => (
            <button key={f} onClick={() => doExport(f)} disabled={!!busy || !valid} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50">
              {busy === f ? <Loader2 size={13} className="animate-spin" /> : f === "pdf" ? <FileText size={13} /> : <Download size={13} />} {l}
            </button>
          ))}
        </div>
      </div>
      {exportError && <p className="text-xs text-red-400">{exportError}</p>}
      {!valid && <p className="text-xs text-amber-300">Choose a start date before the end date.</p>}
      {state.key === key && state.error && <div className="rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">{state.error}</div>}
      {loading && <div className="h-48 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />}
      {s && <StatementView s={s} />}
    </div>
  );
}

function StatementView({ s }) {
  const money = useMoney();
  const cur = s.currency;
  const x = s.summary;
  const rows = s.rows.map((r, i) => ({ ...r, key: r.reference || r.title_key || `${r.rate_source}-${i}`, date: r.date ? r.date.slice(0, 10) : r.date }));
  const columns = s.columns.map((c) => (c.format === "date" ? { ...c, format: "text" } : c));
  const isWithdrawals = s.kind === "withdrawals";

  const summary = isWithdrawals
    ? [
        ["Withdrawn (paid)", x.withdrawn],
        ["Withdrawal fees", x.withdrawal_fees],
        ["In progress", x.withdrawals_in_progress],
        ["Opening balance", x.opening_balance],
        ["Closing balance", x.closing_balance],
      ]
    : [
        ["Partner share", x.partner_share],
        ["Adjustments", x.adjustments],
        ["Reversals", x.reversals],
        ["Net payable", x.net_payable],
        ["Withdrawn in the period", x.withdrawn],
        ["Closing balance", x.closing_balance],
      ];

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {summary.map(([label, v]) => (
          <div key={label} className="rounded-xl border border-[#272727] bg-[#181818] p-3.5">
            <p className="text-[11px] text-zinc-500">{label}</p>
            <p className="mt-0.5 text-base font-semibold text-zinc-100">{money(v, cur)}</p>
          </div>
        ))}
      </div>
      <Card title={`${s.kind_label}: ${s.period.from} to ${s.period.to}`}>
        {rows.length ? (
          <DataTable columns={columns} rows={rows} currency={null} rowHref={s.kind === "catalogue" ? (r) => (r.title_key ? `/studio/content/details?type=${r.type}&id=${r.title_key.split(":")[1]}` : null) : null} />
        ) : (
          <p className="py-6 text-center text-xs text-zinc-500">Nothing recorded for this period.</p>
        )}
        <p className="mt-3 text-[11px] text-zinc-500">Amounts in {cur}. &quot;—&quot; means the figure was not recorded.</p>
      </Card>
      <ul className="space-y-1 text-[11px] text-zinc-500">
        {s.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </>
  );
}
