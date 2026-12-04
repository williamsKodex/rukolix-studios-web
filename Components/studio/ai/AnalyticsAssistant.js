"use client";

import { useState } from "react";
import { Sparkles, Loader2, Send } from "lucide-react";
import { askAnalytics } from "@/lib/api/studioTools";
import { Card, ErrorBox, inputClass, errorMessage } from "@/Components/studio/operations/ui";

/*
 * "Ask about your catalogue" (Studios Phase 8, spec §19). The question is
 * matched to a fixed data lookup on your own records; the answer is written
 * only from that data, which is shown underneath so you can check it.
 */

const EXAMPLES = [
  "Which titles performed best in the last 30 days?",
  "Where do viewers drop off in my series?",
  "Which titles have falling completion?",
  "Which licences end in the next 60 days?",
  "What is waiting for Rukolix approval?",
  "How much did I earn last month?",
];

const label = (k) => k.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());

function DataTable({ data }) {
  if (!data?.rows?.length) return null;
  const cols = Object.keys(data.rows[0]);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-zinc-500">
        <span className="font-semibold text-zinc-300">{data.title}</span>
        {data.period && (
          <span>
            {data.period.from} to {data.period.to}
            {data.period.compared_with ? ` (compared with ${data.period.compared_with})` : ""}
          </span>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg border border-[#272727]">
        <table className="w-full text-xs">
          <thead className="bg-[#121212] text-left text-zinc-500">
            <tr>
              {cols.map((c) => (
                <th key={c} className="px-3 py-2 font-medium">
                  {label(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r, i) => (
              <tr key={i} className="border-t border-[#222]">
                {cols.map((c) => (
                  <td key={c} className="px-3 py-1.5 text-zinc-300">
                    {r[c] === null || r[c] === undefined ? "—" : typeof r[c] === "boolean" ? (r[c] ? "Yes" : "No") : String(r[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.totals && (
        <p className="text-xs text-zinc-400">
          {Object.entries(data.totals)
            .map(([k, v]) => `${label(k)}: ${v ?? "—"} ${data.currency || ""}`)
            .join(" · ")}
        </p>
      )}
      {(data.notes || []).map((n) => (
        <p key={n} className="text-[11px] text-zinc-500">
          {n}
        </p>
      ))}
    </div>
  );
}

export default function AnalyticsAssistant() {
  const [question, setQuestion] = useState("");
  const [state, setState] = useState({ busy: false });

  const ask = async (q) => {
    const text = (q ?? question).trim();
    if (text.length < 3) return;
    setQuestion(text);
    setState({ busy: true });
    try {
      const res = await askAnalytics(text);
      setState({ busy: false, result: res.data });
    } catch (err) {
      setState({ busy: false, error: errorMessage(err, "Couldn't answer that right now.") });
    }
  };

  return (
    <Card className="space-y-4 p-5">
      <div className="flex items-center gap-2">
        <Sparkles size={16} className="text-red-500" />
        <h2 className="text-sm font-semibold">Ask about your catalogue</h2>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        className="flex gap-2"
      >
        <input className={inputClass} maxLength={500} placeholder="e.g. Which titles performed best this month?" value={question} onChange={(e) => setQuestion(e.target.value)} />
        <button type="submit" disabled={state.busy} className="flex items-center gap-1.5 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
          {state.busy ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Ask
        </button>
      </form>
      {!state.result && !state.busy && (
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLES.map((e) => (
            <button key={e} type="button" onClick={() => ask(e)} className="rounded-full border border-[#303030] px-3 py-1 text-[11px] text-zinc-400 hover:border-zinc-500 hover:text-zinc-200">
              {e}
            </button>
          ))}
        </div>
      )}
      <ErrorBox>{state.error}</ErrorBox>
      {state.result && (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-zinc-200">{state.result.answer}</p>
          <DataTable data={state.result.data} />
          <p className="text-[11px] text-zinc-500">Figures come from your Rukolix records. The wording is written by AI; check the table above.</p>
        </div>
      )}
    </Card>
  );
}
