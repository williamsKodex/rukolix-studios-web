"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Upload, Eye, CheckCircle2, Trash2, History, Search, X, Loader2 } from "lucide-react";
import { getSubtitleWorkspace, previewSubtitle, uploadSubtitle, markSubtitleReviewed, removeSubtitle, getAssetHistory } from "@/lib/api/studioTools";
import { PageHeader, Card, ErrorBox, Notice, Empty, Button, Field, Badge, inputClass, formatDateTime, errorMessage } from "@/Components/studio/operations/ui";
import { useAuth } from "@/context/AuthContext";

/*
 * Subtitle workspace (Studios Phase 8, spec §20): every title's subtitle
 * tracks in one place, which target languages are missing, which
 * auto-generated tracks still need a human check, upload with validation and
 * sync checks, preview, and a change history.
 */

const SOURCE = { creator: "Uploaded", auto: "Auto-generated" };
const CHECK_TONE = { passed: "green", warning: "amber", failed: "red" };
const TYPE_LABEL = { movie: "Film", reel: "Reel", episode: "Episode" };

/** Every message in a validation error, not only the first. */
function allErrors(err, fallback) {
  const fe = err?.fieldErrors;
  if (fe) return Object.values(fe).flat().join(" ");
  return errorMessage(err, fallback);
}

function titleOf(row) {
  return row.parent ? `${row.parent.title || "Series"} · ${row.parent.label} · ${row.title || "Untitled"}` : row.title || "Untitled";
}

function UploadPanel({ row, languages, onDone, onCancel }) {
  const [language, setLanguage] = useState(row.missing[0] || "en");
  const [label, setLabel] = useState("");
  const [file, setFile] = useState(null);
  const [state, setState] = useState({ busy: false });

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setState({ busy: true });
    const fd = new FormData();
    fd.append("language", language);
    if (label) fd.append("label", label);
    fd.append("file", file);
    try {
      const res = await uploadSubtitle(row.subject_type, row.subject_id, fd);
      onDone(res.data.warnings || []);
    } catch (err) {
      setState({ busy: false, error: allErrors(err, "Couldn't upload the subtitles.") });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-[#272727] bg-[#121212] p-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Language">
          <select className={inputClass} value={language} onChange={(e) => setLanguage(e.target.value)}>
            {languages.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label} ({l.value})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Label (optional)" hint="Shown to viewers, e.g. English (SDH)">
          <input className={inputClass} maxLength={40} value={label} onChange={(e) => setLabel(e.target.value)} />
        </Field>
        <Field label="File" hint=".srt or .vtt. Replaces any track in this language.">
          <input type="file" accept=".srt,.vtt" className="text-xs text-zinc-400" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </Field>
      </div>
      <ErrorBox>{state.error}</ErrorBox>
      <div className="flex gap-2">
        <Button type="submit" disabled={!file || state.busy}>
          {state.busy ? "Checking…" : "Upload"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Preview({ row, language, onClose }) {
  const [state, setState] = useState({ key: null });
  const key = `${row.subject_type}:${row.subject_id}:${language}`;

  useEffect(() => {
    let live = true;
    previewSubtitle(row.subject_type, row.subject_id, language)
      .then((res) => live && setState({ key, data: res.data }))
      .catch((err) => live && setState({ key, error: errorMessage(err, "Couldn't open the subtitles.") }));
    return () => {
      live = false;
    };
  }, [row.subject_type, row.subject_id, language, key]);

  const ready = state.key === key;
  return (
    <div className="space-y-2 rounded-lg border border-[#272727] bg-[#121212] p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-300">Preview · {language}</span>
        <button type="button" onClick={onClose} className="text-zinc-500 hover:text-zinc-300" aria-label="Close preview">
          <X size={14} />
        </button>
      </div>
      {!ready && <Loader2 size={16} className="animate-spin text-zinc-500" />}
      {ready && <ErrorBox>{state.error || state.data?.error}</ErrorBox>}
      {ready && state.data && (
        <>
          <p className="text-[11px] text-zinc-500">
            Showing {state.data.cues.length} of {state.data.total} cues
          </p>
          <div className="max-h-72 space-y-1 overflow-y-auto font-mono text-xs">
            {state.data.cues.map((c, i) => (
              <div key={i} className="grid grid-cols-[150px_1fr] gap-3">
                <span className="text-zinc-500">
                  {c.start} → {c.end}
                </span>
                <span className="whitespace-pre-wrap text-zinc-300">{c.text}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function HistoryList({ row }) {
  const [state, setState] = useState({ key: null });
  const key = `${row.subject_type}:${row.subject_id}`;
  useEffect(() => {
    let live = true;
    getAssetHistory(row.subject_type, row.subject_id, "subtitles")
      .then((res) => live && setState({ key, items: res.data }))
      .catch((err) => live && setState({ key, error: errorMessage(err, "Couldn't load the history.") }));
    return () => {
      live = false;
    };
  }, [row.subject_type, row.subject_id, key]);

  if (state.key !== key) return <Loader2 size={16} className="animate-spin text-zinc-500" />;
  if (state.error) return <ErrorBox>{state.error}</ErrorBox>;
  if (!state.items.length) return <p className="text-xs text-zinc-500">No subtitle changes recorded yet.</p>;
  return (
    <ul className="space-y-1 text-xs">
      {state.items.map((v) => (
        <li key={v.id} className="flex flex-wrap gap-x-3 text-zinc-400">
          <span className="text-zinc-500">{formatDateTime(v.created_at)}</span>
          <span className="text-zinc-300">
            {v.asset.replace("subtitle:", "")} {v.action}
          </span>
          {v.meta?.file && <span>{v.meta.file}</span>}
          <span className="text-zinc-500">{v.actor_name || v.actor_type}</span>
        </li>
      ))}
    </ul>
  );
}

function Row({ row, languages, canEdit, onChanged }) {
  const [panel, setPanel] = useState(null);
  const [state, setState] = useState({});

  const act = async (fn, okMessage) => {
    setState({ busy: true });
    try {
      await fn();
      setState({ notice: okMessage });
      onChanged();
    } catch (err) {
      setState({ error: allErrors(err, "That didn't work.") });
    }
  };

  return (
    <Card className="space-y-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={`/studio/content/details?type=${row.subject_type}&id=${row.subject_id}`} className="text-sm font-semibold hover:underline">
            {titleOf(row)}
          </Link>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <Badge>{TYPE_LABEL[row.subject_type] || row.subject_type}</Badge>
            {row.missing.length > 0 && <Badge tone="amber">Missing: {row.missing.join(", ")}</Badge>}
            {row.unreviewed > 0 && <Badge tone="blue">{row.unreviewed} to check</Badge>}
          </div>
        </div>
        <div className="flex gap-1">
          {canEdit && (
            <Button variant="secondary" className="flex items-center gap-1.5" onClick={() => setPanel(panel === "upload" ? null : "upload")}>
              <Upload size={14} /> Upload
            </Button>
          )}
          <Button variant="ghost" className="flex items-center gap-1.5" onClick={() => setPanel(panel === "history" ? null : "history")}>
            <History size={14} /> History
          </Button>
        </div>
      </div>

      {row.tracks.length === 0 ? (
        <p className="text-xs text-zinc-500">No subtitle tracks yet.</p>
      ) : (
        <div className="divide-y divide-[#222] rounded-lg border border-[#272727]">
          {row.tracks.map((t) => (
            <div key={t.language} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-zinc-200">{t.label}</span>
                <span className="text-zinc-500">{t.language}</span>
                <Badge tone={t.source === "creator" ? "zinc" : "blue"}>{SOURCE[t.source] || t.source}</Badge>
                {t.check && <Badge tone={CHECK_TONE[t.check] || "zinc"}>Check: {t.check}</Badge>}
                {!t.reviewed && <Badge tone="amber">Not checked by a person</Badge>}
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" className="flex items-center gap-1 !px-2" onClick={() => setPanel(panel === `p:${t.language}` ? null : `p:${t.language}`)}>
                  <Eye size={13} /> Preview
                </Button>
                {canEdit && !t.reviewed && (
                  <Button
                    variant="ghost"
                    disabled={state.busy}
                    className="flex items-center gap-1 !px-2"
                    onClick={() => act(() => markSubtitleReviewed(row.subject_type, row.subject_id, t.language), `${t.label} marked as checked.`)}
                  >
                    <CheckCircle2 size={13} /> Mark checked
                  </Button>
                )}
                {canEdit && (
                  <Button
                    variant="danger"
                    disabled={state.busy}
                    className="flex items-center gap-1 !px-2"
                    onClick={() => {
                      if (window.confirm(`Remove the ${t.label} subtitles from this title?`)) {
                        act(() => removeSubtitle(row.subject_type, row.subject_id, t.language), `${t.label} removed.`);
                      }
                    }}
                  >
                    <Trash2 size={13} /> Remove
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ErrorBox>{state.error}</ErrorBox>
      <Notice>{state.notice}</Notice>

      {panel === "upload" && (
        <UploadPanel
          row={row}
          languages={languages}
          onCancel={() => setPanel(null)}
          onDone={(warnings) => {
            setPanel(null);
            setState({ notice: warnings.length ? `Uploaded. Please check: ${warnings.map((w) => w.message).join(" ")}` : "Subtitles uploaded and checked." });
            onChanged();
          }}
        />
      )}
      {panel?.startsWith("p:") && <Preview row={row} language={panel.slice(2)} onClose={() => setPanel(null)} />}
      {panel === "history" && <HistoryList row={row} />}
    </Card>
  );
}

export default function SubtitlesPage() {
  const { can } = useAuth();
  const canEdit = can("content.edit_metadata");
  const [filters, setFilters] = useState({ type: "", q: "", missing: false, unreviewed: false });
  const [search, setSearch] = useState("");
  const [state, setState] = useState({ key: null });
  const [tick, setTick] = useState(0);
  const key = JSON.stringify(filters) + tick;

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let live = true;
    getSubtitleWorkspace(filters)
      .then((res) => live && setState({ key, data: res.data }))
      .catch((err) => live && setState({ key, error: errorMessage(err, "Couldn't load subtitles.") }));
    return () => {
      live = false;
    };
  }, [filters, key]);

  const data = state.data;
  const loading = state.key !== key && !data;

  return (
    <div className="space-y-6 p-6">
      <PageHeader title="Subtitles" subtitle="Every subtitle track across your catalogue: what's missing, what needs a check, and what changed." />

      {data && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Card className="p-4">
            <p className="text-xs text-zinc-500">Titles</p>
            <p className="text-2xl font-bold">{data.totals.titles}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-zinc-500">Missing a target language</p>
            <p className="text-2xl font-bold">{data.totals.missing}</p>
            {data.targets.length > 0 && <p className="text-[11px] text-zinc-500">Targets: {data.targets.join(", ")}</p>}
          </Card>
          <Card className="p-4">
            <p className="text-xs text-zinc-500">Auto-generated tracks to check</p>
            <p className="text-2xl font-bold">{data.totals.unreviewed}</p>
          </Card>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <form
          className="relative"
          onSubmit={(e) => {
            e.preventDefault();
            setFilters((f) => ({ ...f, q: search.trim() }));
          }}
        >
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input className={`${inputClass} w-64 pl-8`} placeholder="Search titles" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <select className={`${inputClass} w-40`} value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}>
          <option value="">All types</option>
          <option value="movie">Films</option>
          <option value="episode">Episodes</option>
          <option value="reel">Reels</option>
        </select>
        <label className="flex items-center gap-1.5 text-xs text-zinc-400">
          <input type="checkbox" checked={filters.missing} onChange={(e) => setFilters((f) => ({ ...f, missing: e.target.checked }))} /> Missing languages
        </label>
        <label className="flex items-center gap-1.5 text-xs text-zinc-400">
          <input type="checkbox" checked={filters.unreviewed} onChange={(e) => setFilters((f) => ({ ...f, unreviewed: e.target.checked }))} /> Needs a check
        </label>
      </div>

      <ErrorBox>{state.error}</ErrorBox>
      {loading && <Loader2 size={18} className="animate-spin text-zinc-500" />}
      {data && data.rows.length === 0 && <Empty>No titles match these filters.</Empty>}
      <div className="space-y-3">
        {data?.rows.map((row) => (
          <Row key={`${row.subject_type}:${row.subject_id}`} row={row} languages={data.languages} canEdit={canEdit} onChanged={reload} />
        ))}
      </div>
    </div>
  );
}
