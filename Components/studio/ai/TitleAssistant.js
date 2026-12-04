"use client";

import { useState } from "react";
import { Sparkles, Loader2, Copy, Check, Wrench } from "lucide-react";
import { suggestMetadata, explainQuality } from "@/lib/api/studioTools";
import { Card, ErrorBox, Button, Badge, errorMessage } from "@/Components/studio/operations/ui";

/*
 * AI assistant for one title (Studios Phase 8, spec §19). Suggestions are
 * never saved by the assistant: "Use this" fills the edit form, and the
 * partner reviews and saves it themselves.
 */

function CopyButton({ text }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
      className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200"
    >
      {done ? <Check size={12} /> : <Copy size={12} />} {done ? "Copied" : "Copy"}
    </button>
  );
}

function Suggestion({ label, children, actions }) {
  return (
    <div className="rounded-lg border border-[#272727] bg-[#121212] p-3">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">{label}</span>
        <div className="flex items-center gap-3">{actions}</div>
      </div>
      <div className="text-sm text-zinc-200">{children}</div>
    </div>
  );
}

export default function TitleAssistant({ type, id, canEdit, onApply }) {
  const [meta, setMeta] = useState({ busy: false });
  const [quality, setQuality] = useState({ busy: false });

  const runMeta = async () => {
    setMeta({ busy: true });
    try {
      const res = await suggestMetadata(type, id);
      setMeta({ busy: false, data: res.data });
    } catch (err) {
      setMeta({ busy: false, error: errorMessage(err, "Couldn't get suggestions.") });
    }
  };
  const runQuality = async () => {
    setQuality({ busy: true });
    try {
      const res = await explainQuality(type, id);
      setQuality({ busy: false, data: res.data });
    } catch (err) {
      setQuality({ busy: false, error: errorMessage(err, "Couldn't explain the checks.") });
    }
  };

  const d = meta.data;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Details assistant</h2>
            <p className="mt-1 text-xs text-zinc-500">Suggests a synopsis, description, genres, tags and spelling fixes from what you have entered. Nothing changes until you save.</p>
          </div>
          <Button onClick={runMeta} disabled={meta.busy} className="flex shrink-0 items-center gap-1.5">
            {meta.busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} {d ? "Try again" : "Suggest"}
          </Button>
        </div>
        <ErrorBox>{meta.error}</ErrorBox>
        {d && (
          <div className="space-y-3">
            {d.notes && <p className="text-xs text-zinc-400">{d.notes}</p>}
            {d.description && (
              <Suggestion
                label="Description"
                actions={
                  <>
                    <CopyButton text={d.description} />
                    {canEdit && (
                      <button type="button" className="text-[11px] text-red-400 hover:text-red-300" onClick={() => onApply({ description: d.description })}>
                        Use this
                      </button>
                    )}
                  </>
                }
              >
                <p className="whitespace-pre-wrap">{d.description}</p>
              </Suggestion>
            )}
            {d.synopsis && (
              <Suggestion label="Synopsis (Professional details)" actions={<CopyButton text={d.synopsis} />}>
                {d.synopsis}
              </Suggestion>
            )}
            {(d.genres.length > 0 || d.tags.length > 0) && (
              <Suggestion
                label="Genres and tags"
                actions={
                  canEdit && (
                    <button type="button" className="text-[11px] text-red-400 hover:text-red-300" onClick={() => onApply({ genres: d.genres, tags: d.tags })}>
                      Use these
                    </button>
                  )
                }
              >
                <div className="flex flex-wrap gap-1.5">
                  {d.genres.map((g) => (
                    <Badge key={`g${g.id}`} tone="blue">
                      {g.name}
                    </Badge>
                  ))}
                  {d.tags.map((t) => (
                    <Badge key={`t${t.id}`}>{t.name}</Badge>
                  ))}
                </div>
              </Suggestion>
            )}
            {d.keywords.length > 0 && (
              <Suggestion label="Search keywords" actions={<CopyButton text={d.keywords.join(", ")} />}>
                {d.keywords.join(", ")}
              </Suggestion>
            )}
            {d.content_advisories.length > 0 && (
              <Suggestion label="Possible content advisories (check in Professional details)">{d.content_advisories.map((a) => a.replaceAll("_", " ")).join(", ")}</Suggestion>
            )}
            {d.corrections.length > 0 && (
              <Suggestion label="Corrections">
                <ul className="space-y-1.5">
                  {d.corrections.map((c, i) => (
                    <li key={i} className="text-xs">
                      <span className="text-zinc-500">{c.field}:</span> {c.issue} {c.suggestion && <span className="text-emerald-300">→ {c.suggestion}</span>}
                    </li>
                  ))}
                </ul>
              </Suggestion>
            )}
          </div>
        )}
      </Card>

      <Card className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Quality assistant</h2>
            <p className="mt-1 text-xs text-zinc-500">Explains the technical check results in plain language and how to fix them. It only uses the recorded checks.</p>
          </div>
          <Button variant="secondary" onClick={runQuality} disabled={quality.busy} className="flex shrink-0 items-center gap-1.5">
            {quality.busy ? <Loader2 size={14} className="animate-spin" /> : <Wrench size={14} />} Explain
          </Button>
        </div>
        <ErrorBox>{quality.error}</ErrorBox>
        {quality.data && (
          <div className="space-y-3">
            <p className="text-sm text-zinc-300">{quality.data.summary}</p>
            {quality.data.items.map((it, i) => (
              <div key={i} className="rounded-lg border border-[#272727] bg-[#121212] p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone={it.severity === "error" ? "red" : "amber"}>{it.severity === "error" ? "Must fix" : "Check"}</Badge>
                  <span className="text-xs font-medium text-zinc-300">{it.asset}</span>
                </div>
                <p className="text-xs text-zinc-300">{it.what}</p>
                {it.fix && <p className="mt-1.5 whitespace-pre-wrap text-xs text-emerald-300">{it.fix}</p>}
              </div>
            ))}
          </div>
        )}
      </Card>
      <p className="text-[11px] text-zinc-500 lg:col-span-2">AI suggestions can be wrong. Check them before saving; Rukolix still reviews every title.</p>
    </div>
  );
}
