"use client";

import { useEffect, useState } from "react";
import { Download, FileBarChart, Loader2 } from "lucide-react";
import { getReports, requestReport, downloadReport } from "@/lib/api/studioTools";
import { PageHeader, Card, ErrorBox, Notice, Empty, Button, Field, Badge, inputClass, formatDateTime, errorMessage } from "@/Components/studio/operations/ui";

/*
 * Reports centre (Studios Phase 8, spec §23). Each report is built in the
 * background from your recorded data and kept for download for a few days.
 * You only see the report types your permissions allow.
 */

const STATUS = {
  queued: { tone: "zinc", label: "Waiting" },
  running: { tone: "blue", label: "Being made" },
  ready: { tone: "green", label: "Ready" },
  failed: { tone: "red", label: "Failed" },
  expired: { tone: "zinc", label: "Expired" },
};

const iso = (d) => d.toISOString().slice(0, 10);
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return iso(d);
};

function allErrors(err, fallback) {
  const fe = err?.fieldErrors;
  if (fe) return Object.values(fe).flat().join(" ");
  return errorMessage(err, fallback);
}

export default function ReportsPage() {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState({ key: null });
  const [form, setForm] = useState({ type: "", format: "xlsx", from: daysAgo(29), to: iso(new Date()) });
  const [msg, setMsg] = useState({});

  useEffect(() => {
    let live = true;
    getReports()
      .then((res) => live && setState({ key: tick, runs: res.data, meta: res.meta }))
      .catch((err) => live && setState({ key: tick, error: errorMessage(err, "Couldn't load reports.") }));
    return () => {
      live = false;
    };
  }, [tick]);

  const active = (state.runs || []).some((r) => r.status === "queued" || r.status === "running");
  useEffect(() => {
    if (!active) return undefined;
    const t = setTimeout(() => setTick((n) => n + 1), 5000);
    return () => clearTimeout(t);
  }, [active, state.key]);

  const types = state.meta?.types || [];
  const type = types.find((t) => t.key === form.type) || types[0];
  const labelOf = (k) => types.find((t) => t.key === k)?.label || k;

  const submit = async (e) => {
    e.preventDefault();
    if (!type) return;
    setMsg({ busy: true });
    try {
      await requestReport({ type: type.key, format: form.format, ...(type.period ? { from: form.from, to: form.to } : {}) });
      setMsg({ notice: "Report requested. We'll let you know when it's ready." });
      setTick((n) => n + 1);
    } catch (err) {
      setMsg({ error: allErrors(err, "Couldn't request the report.") });
    }
  };

  return (
    <div className="space-y-6 p-6">
      <PageHeader title="Reports" subtitle="Download your catalogue, delivery, rights, analytics and finance data as CSV, Excel or PDF." />
      <ErrorBox>{state.error}</ErrorBox>
      {!state.meta && !state.error && <Loader2 size={18} className="animate-spin text-zinc-500" />}

      {state.meta && types.length === 0 && <Empty>Your role doesn&apos;t include any reports. Ask the account owner if you need one.</Empty>}

      {type && (
        <Card className="p-5">
          <form onSubmit={submit} className="space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <FileBarChart size={16} /> New report
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Report" hint={type.help}>
                <select className={inputClass} value={type.key} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                  {types.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Format">
                <select className={inputClass} value={form.format} onChange={(e) => setForm((f) => ({ ...f, format: e.target.value }))}>
                  {state.meta.formats.map((f) => (
                    <option key={f} value={f}>
                      {f === "xlsx" ? "Excel (.xlsx)" : f.toUpperCase()}
                    </option>
                  ))}
                </select>
              </Field>
              {type.period ? (
                <>
                  <Field label="From">
                    <input type="date" className={inputClass} value={form.from} max={form.to} onChange={(e) => setForm((f) => ({ ...f, from: e.target.value }))} />
                  </Field>
                  <Field label="To">
                    <input type="date" className={inputClass} value={form.to} min={form.from} max={iso(new Date())} onChange={(e) => setForm((f) => ({ ...f, to: e.target.value }))} />
                  </Field>
                </>
              ) : (
                <p className="self-center text-xs text-zinc-500 lg:col-span-2">This report shows everything as it is today.</p>
              )}
            </div>
            {form.format === "pdf" && <p className="text-[11px] text-zinc-500">PDF reports include the first 5,000 rows. Use Excel or CSV for the full data.</p>}
            <ErrorBox>{msg.error}</ErrorBox>
            <Notice>{msg.notice}</Notice>
            <Button type="submit" disabled={msg.busy}>
              Create report
            </Button>
          </form>
        </Card>
      )}

      {state.runs && (
        <Card className="p-5">
          <h2 className="mb-1 text-sm font-semibold">Your reports</h2>
          <p className="mb-3 text-[11px] text-zinc-500">Files are kept for {state.meta.keep_days} days.</p>
          {state.runs.length === 0 ? (
            <Empty>No reports yet.</Empty>
          ) : (
            <div className="divide-y divide-[#222]">
              {state.runs.map((r) => {
                const st = STATUS[r.status] || { tone: "zinc", label: r.status };
                return (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div>
                      <p className="text-sm text-zinc-200">
                        {labelOf(r.type)} <span className="text-xs uppercase text-zinc-500">{r.format}</span>
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {r.params?.from && types.find((t) => t.key === r.type)?.period ? `${r.params.from} to ${r.params.to} · ` : ""}
                        requested {formatDateTime(r.created_at)}
                        {r.requested_by ? ` by ${r.requested_by}` : ""}
                        {r.row_count !== null && r.row_count !== undefined ? ` · ${r.row_count} rows` : ""}
                      </p>
                      {r.error && <p className="text-[11px] text-red-300">{r.error}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={st.tone}>{st.label}</Badge>
                      {r.status === "ready" && (
                        <Button
                          variant="secondary"
                          className="flex items-center gap-1.5"
                          onClick={() => downloadReport(r.id, r.filename).catch((err) => setMsg({ error: errorMessage(err, "Couldn't download the report.") }))}
                        >
                          <Download size={14} /> Download
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
