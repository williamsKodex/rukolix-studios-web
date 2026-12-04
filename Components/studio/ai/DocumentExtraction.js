"use client";

import { useEffect, useState } from "react";
import { Sparkles, Loader2, Check, X } from "lucide-react";
import { getExtractions, extractDocument, reviewExtraction } from "@/lib/api/studioTools";
import { Card, ErrorBox, Button, Badge, inputClass, formatDateTime, errorMessage } from "@/Components/studio/operations/ui";

/*
 * AI document reading (Studios Phase 8, spec §19). The AI lists the key terms
 * it finds in a contract or licence. It changes nothing: a person compares the
 * summary with the document and confirms or dismisses it. Confirming records
 * that the summary was checked; it does not change any rights, dates or money.
 */

const STATUS = {
  needs_review: { tone: "amber", label: "Needs a person to check" },
  confirmed: { tone: "green", label: "Checked and confirmed" },
  dismissed: { tone: "zinc", label: "Dismissed" },
  failed: { tone: "red", label: "Couldn't read" },
};

const FIELDS = [
  ["document_type", "Document type"],
  ["parties", "Parties"],
  ["signed_on", "Signed on"],
  ["starts_on", "Starts"],
  ["ends_on", "Ends"],
  ["auto_renews", "Renews automatically"],
  ["renewal_notice_days", "Renewal notice (days)"],
  ["territories", "Territories"],
  ["exclusivity", "Exclusivity"],
  ["media_rights", "Media rights"],
  ["titles", "Titles"],
  ["revenue_terms", "Revenue terms (as written)"],
  ["minimum_guarantee", "Minimum guarantee (as written)"],
  ["payment_terms", "Payment terms (as written)"],
  ["termination", "Termination"],
  ["obligations", "Obligations"],
];

function show(v) {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (Array.isArray(v)) {
    if (!v.length) return null;
    return v.map((x) => (typeof x === "object" && x ? [x.name, x.role].filter(Boolean).join(" — ") : String(x))).join("; ");
  }
  return String(v).replaceAll("_", " ");
}

function Summary({ ext, canReview, onChanged }) {
  const [note, setNote] = useState("");
  const [state, setState] = useState({});
  const d = ext.data || {};
  const st = STATUS[ext.status] || { tone: "zinc", label: ext.status };

  const decide = async (decision) => {
    setState({ busy: true });
    try {
      await reviewExtraction(ext.id, decision, note || undefined);
      onChanged();
    } catch (err) {
      setState({ error: errorMessage(err, "Couldn't save your review.") });
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-[#272727] bg-[#121212] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={st.tone}>{st.label}</Badge>
          <span className="text-[11px] text-zinc-500">
            {ext.source_name} · {formatDateTime(ext.created_at)}
            {ext.created_by ? ` · ${ext.created_by}` : ""}
          </span>
        </div>
        {ext.reviewed_by && (
          <span className="text-[11px] text-zinc-500">
            Reviewed by {ext.reviewed_by} · {formatDateTime(ext.reviewed_at)}
          </span>
        )}
      </div>
      {ext.error && <p className="text-xs text-red-300">{ext.error}</p>}
      {ext.data && (
        <dl className="grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2">
          {FIELDS.map(([k, label]) => {
            const v = show(d[k]);
            if (!v) return null;
            return (
              <div key={k} className="min-w-0">
                <dt className="text-zinc-500">
                  {label}
                  {d.source?.[k] && <span className="text-zinc-600"> · {d.source[k]}</span>}
                </dt>
                <dd className="whitespace-pre-wrap text-zinc-200">{v}</dd>
              </div>
            );
          })}
        </dl>
      )}
      {d.unclear?.length > 0 && (
        <div className="rounded-md border border-amber-900/50 bg-amber-950/20 p-2 text-xs text-amber-200">
          <p className="font-medium">Unclear in the document</p>
          <ul className="mt-1 list-disc pl-4">
            {d.unclear.map((u, i) => (
              <li key={i}>{u}</li>
            ))}
          </ul>
        </div>
      )}
      {ext.review_note && <p className="text-xs text-zinc-400">Review note: {ext.review_note}</p>}
      {ext.status === "needs_review" && canReview && (
        <div className="space-y-2 border-t border-[#272727] pt-3">
          <input className={inputClass} maxLength={2000} placeholder="Note (optional), e.g. checked against clause 4" value={note} onChange={(e) => setNote(e.target.value)} />
          <ErrorBox>{state.error}</ErrorBox>
          <div className="flex gap-2">
            <Button disabled={state.busy} className="flex items-center gap-1.5" onClick={() => decide("confirm")}>
              <Check size={14} /> I checked it against the document
            </Button>
            <Button variant="ghost" disabled={state.busy} className="flex items-center gap-1.5" onClick={() => decide("dismiss")}>
              <X size={14} /> Dismiss
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DocumentExtraction({ sourceType, sourceId, documentId, canReview }) {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState({ key: null });
  const [run, setRun] = useState({});
  const key = `${sourceType}:${sourceId}:${tick}`;

  useEffect(() => {
    let live = true;
    getExtractions({ source_type: sourceType, source_id: sourceId })
      .then((res) => live && setState({ key, items: res.data }))
      .catch((err) => live && setState({ key, error: errorMessage(err, "Couldn't load AI summaries.") }));
    return () => {
      live = false;
    };
  }, [sourceType, sourceId, key]);

  const items = (state.items || []).filter((e) => !documentId || e.source_ref === documentId || !e.source_ref);

  const extract = async () => {
    setRun({ busy: true });
    try {
      await extractDocument({ source_type: sourceType, source_id: sourceId, ...(documentId ? { document_id: documentId } : {}) });
      setRun({});
    } catch (err) {
      setRun({ error: errorMessage(err, "The AI couldn't read this document.") });
    }
    setTick((n) => n + 1);
  };

  return (
    <Card className="space-y-3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles size={15} className="text-red-500" /> Key terms (AI)
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            AI lists the dates, territories, rights and terms it finds. It changes nothing, and it can be wrong: compare it with the document before relying on it.
          </p>
        </div>
        <Button variant="secondary" disabled={run.busy} className="flex shrink-0 items-center gap-1.5" onClick={extract}>
          {run.busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} {run.busy ? "Reading…" : "Read key terms"}
        </Button>
      </div>
      <ErrorBox>{run.error || state.error}</ErrorBox>
      {state.key === key && items.length === 0 && !run.busy && <p className="text-xs text-zinc-500">No AI summaries yet. PDF, Word (.docx) and text files can be read.</p>}
      {items.map((e) => (
        <Summary key={e.id} ext={e} canReview={canReview} onChanged={() => setTick((n) => n + 1)} />
      ))}
    </Card>
  );
}
