"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Upload, Download, ArrowLeft, Loader2, Play, RotateCcw, FileSpreadsheet } from "lucide-react";
import {
  getImportOptions,
  getImports,
  getImport,
  uploadImport,
  saveImportMapping,
  startImport,
  downloadImportTemplate,
  downloadImportProblems,
} from "@/lib/api/studioTools";
import { PageHeader, Card, ErrorBox, Notice, Empty, Button, Field, Badge, Pager, inputClass, formatDateTime, errorMessage } from "@/Components/studio/operations/ui";
import { useAuth } from "@/context/AuthContext";

/*
 * Bulk catalogue import (Studios Phase 8, spec §22). Upload a CSV or Excel
 * sheet, match its columns to Rukolix fields, check every row, then create
 * the titles as drafts. Nothing is published or sent for review by an import;
 * video, artwork and rights are added per title afterwards.
 */

const STATUS = {
  uploaded: { tone: "amber", label: "Needs column matching" },
  validated: { tone: "blue", label: "Checked, ready to import" },
  importing: { tone: "blue", label: "Importing" },
  completed: { tone: "green", label: "Finished" },
  failed: { tone: "red", label: "Stopped" },
};
const ROW_TONE = { valid: "green", invalid: "red", imported: "green", failed: "red", pending: "zinc" };
const TYPE_PATH = { movie: "movie", series: "series", reel: "reel" };

function allErrors(err, fallback) {
  const fe = err?.fieldErrors;
  if (fe) return Object.values(fe).flat().join(" ");
  return errorMessage(err, fallback);
}

function NewImport({ options, onCreated }) {
  const [type, setType] = useState(options.types[0]?.key || "movie");
  const [file, setFile] = useState(null);
  const [state, setState] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setState({ busy: true });
    const fd = new FormData();
    fd.append("content_type", type);
    fd.append("file", file);
    try {
      const res = await uploadImport(fd);
      onCreated(res.data.id);
    } catch (err) {
      setState({ error: allErrors(err, "Couldn't read that file.") });
    }
  };

  const template = async (format) => {
    try {
      await downloadImportTemplate(type, format);
    } catch (err) {
      setState({ error: errorMessage(err, "Couldn't download the template.") });
    }
  };

  const fields = options.types.find((t) => t.key === type)?.fields || [];

  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-sm font-semibold">Start an import</h2>
        <p className="mt-1 text-xs text-zinc-500">
          CSV or Excel (.xlsx), up to {options.max_rows.toLocaleString()} rows and {options.max_mb} MB. Every title is created as a draft for you to finish and submit.
        </p>
      </div>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-end">
        <Field label="What are you importing?">
          <select className={inputClass} value={type} onChange={(e) => setType(e.target.value)}>
            {options.types.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Spreadsheet">
          <input type="file" accept=".csv,.txt,.xlsx" className="text-xs text-zinc-400" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </Field>
        <Button type="submit" disabled={!file || state.busy} className="flex items-center gap-1.5">
          {state.busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} Upload
        </Button>
      </form>
      <ErrorBox>{state.error}</ErrorBox>
      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
        <span>Template:</span>
        <Button variant="secondary" className="flex items-center gap-1 !py-1 text-xs" onClick={() => template("xlsx")}>
          <Download size={12} /> Excel
        </Button>
        <Button variant="secondary" className="flex items-center gap-1 !py-1 text-xs" onClick={() => template("csv")}>
          <Download size={12} /> CSV
        </Button>
      </div>
      <p className="text-[11px] text-zinc-500">Columns: {fields.map((f) => f.label + (f.required ? " (required)" : "")).join(", ")}</p>
    </Card>
  );
}

function ImportDetail({ id, canUpload, onBack }) {
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);
  const [state, setState] = useState({ key: null });
  const [mapping, setMapping] = useState(null);
  const [msg, setMsg] = useState({});
  const key = `${id}:${filter}:${page}:${tick}`;

  useEffect(() => {
    let live = true;
    getImport(id, { status: filter, page })
      .then((res) => live && setState({ key, ...res }))
      .catch((err) => live && setState({ key, error: errorMessage(err, "Couldn't load the import.") }));
    return () => {
      live = false;
    };
  }, [id, filter, page, key]);

  const imp = state.data;
  const busyStatus = imp?.status === "importing";

  // Keep checking while rows are being created.
  useEffect(() => {
    if (!busyStatus) return undefined;
    const t = setTimeout(() => setTick((n) => n + 1), 4000);
    return () => clearTimeout(t);
  }, [busyStatus, key]);

  const currentMapping = mapping ?? imp?.mapping ?? {};
  const editable = imp && (imp.status === "uploaded" || imp.status === "validated");

  const act = async (fn, ok) => {
    setMsg({ busy: true });
    try {
      await fn();
      setMsg({ notice: ok });
      setMapping(null);
      setTick((n) => n + 1);
    } catch (err) {
      setMsg({ error: allErrors(err, "That didn't work.") });
    }
  };

  if (!imp) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" className="flex items-center gap-1.5" onClick={onBack}>
          <ArrowLeft size={14} /> All imports
        </Button>
        <ErrorBox>{state.error}</ErrorBox>
        {!state.error && <Loader2 size={18} className="animate-spin text-zinc-500" />}
      </div>
    );
  }

  const st = STATUS[imp.status] || { tone: "zinc", label: imp.status };
  const mappedFields = Object.values(currentMapping);
  const columns = imp.fields.filter((f) => mappedFields.includes(f.key));

  return (
    <div className="space-y-5">
      <Button variant="ghost" className="flex items-center gap-1.5" onClick={onBack}>
        <ArrowLeft size={14} /> All imports
      </Button>

      <Card className="space-y-3 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <FileSpreadsheet size={16} /> {imp.filename}
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              {imp.content_type} · uploaded {formatDateTime(imp.created_at)} {imp.created_by ? `by ${imp.created_by}` : ""}
            </p>
          </div>
          <Badge tone={st.tone}>{st.label}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-5">
          {[
            ["Rows", imp.total_rows],
            ["Ready", imp.valid_rows],
            ["With errors", imp.invalid_rows],
            ["Imported", imp.imported_rows],
            ["Failed", imp.failed_rows],
          ].map(([l, v]) => (
            <div key={l} className="rounded-lg bg-[#121212] p-2">
              <p className="text-lg font-bold">{v ?? 0}</p>
              <p className="text-[11px] text-zinc-500">{l}</p>
            </div>
          ))}
        </div>
        {imp.status === "importing" && imp.valid_rows > 0 && (
          <div className="h-1.5 overflow-hidden rounded-full bg-[#272727]">
            <div className="h-full bg-red-600 transition-all" style={{ width: `${Math.min(100, Math.round(((imp.imported_rows + imp.failed_rows) / imp.valid_rows) * 100))}%` }} />
          </div>
        )}
        <ErrorBox>{imp.error}</ErrorBox>
        <ErrorBox>{msg.error}</ErrorBox>
        <Notice>{msg.notice}</Notice>
        <div className="flex flex-wrap gap-2">
          {canUpload && imp.status === "validated" && (
            <Button
              disabled={msg.busy || imp.valid_rows === 0}
              className="flex items-center gap-1.5"
              onClick={() => {
                if (window.confirm(`Create ${imp.valid_rows} draft title(s)? Rows with errors are skipped.`)) {
                  act(() => startImport(imp.id), "Import started. Titles are created as drafts.");
                }
              }}
            >
              <Play size={14} /> Import {imp.valid_rows} title(s)
            </Button>
          )}
          {canUpload && ["completed", "failed"].includes(imp.status) && (imp.failed_rows > 0 || imp.status === "failed") && (
            <Button variant="secondary" disabled={msg.busy} className="flex items-center gap-1.5" onClick={() => act(() => startImport(imp.id, true), "Retrying the remaining rows.")}>
              <RotateCcw size={14} /> Retry failed rows
            </Button>
          )}
          {(imp.invalid_rows > 0 || imp.failed_rows > 0) && (
            <Button
              variant="secondary"
              className="flex items-center gap-1.5"
              onClick={() => downloadImportProblems(imp.id).catch((err) => setMsg({ error: errorMessage(err, "Couldn't download the problems.") }))}
            >
              <Download size={14} /> Download problem rows
            </Button>
          )}
          {imp.status === "completed" && (
            <Link href="/studio/content" className="rounded-full px-4 py-1.5 text-sm text-zinc-300 hover:bg-[#272727]">
              Open content
            </Link>
          )}
        </div>
      </Card>

      {editable && (
        <Card className="space-y-3 p-5">
          <div>
            <h3 className="text-sm font-semibold">Match your columns</h3>
            <p className="mt-1 text-xs text-zinc-500">We matched what we could. Change any column, or skip it. Title is required.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {imp.headers.map((h, i) => (
              <Field key={i} label={h || `Column ${i + 1}`}>
                <select
                  className={inputClass}
                  value={currentMapping[String(i)] || ""}
                  onChange={(e) => {
                    const next = { ...currentMapping };
                    if (e.target.value) {
                      for (const k of Object.keys(next)) if (next[k] === e.target.value) delete next[k];
                      next[String(i)] = e.target.value;
                    } else {
                      delete next[String(i)];
                    }
                    setMapping(next);
                  }}
                >
                  <option value="">Skip this column</option>
                  {imp.fields.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </Field>
            ))}
          </div>
          {mapping && (
            <Button disabled={msg.busy} onClick={() => act(() => saveImportMapping(imp.id, mapping), "Columns saved and rows checked again.")}>
              Save and check rows
            </Button>
          )}
        </Card>
      )}

      <Card className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Rows</h3>
          <select
            className={`${inputClass} w-44`}
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All rows</option>
            <option value="valid">Ready</option>
            <option value="invalid">With errors</option>
            <option value="imported">Imported</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        {state.rows.length === 0 ? (
          <Empty>No rows here.</Empty>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-[#272727]">
            <table className="w-full text-xs">
              <thead className="bg-[#121212] text-left text-zinc-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Row</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  {columns.map((c) => (
                    <th key={c.key} className="px-3 py-2 font-medium">
                      {c.label}
                    </th>
                  ))}
                  <th className="px-3 py-2 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody>
                {state.rows.map((r) => (
                  <tr key={r.id} className="border-t border-[#222] align-top">
                    <td className="px-3 py-1.5 text-zinc-500">{r.row}</td>
                    <td className="px-3 py-1.5">
                      <Badge tone={ROW_TONE[r.status] || "zinc"}>{r.status}</Badge>
                    </td>
                    {columns.map((c) => {
                      const v = r.values?.[c.key];
                      return (
                        <td key={c.key} className="max-w-48 truncate px-3 py-1.5 text-zinc-300">
                          {v === null || v === undefined || v === "" ? "—" : Array.isArray(v) ? v.join(", ") : String(v)}
                        </td>
                      );
                    })}
                    <td className="px-3 py-1.5">
                      {r.errors.map((e) => (
                        <p key={e} className="text-red-300">
                          {e}
                        </p>
                      ))}
                      {r.warnings.map((w) => (
                        <p key={w} className="text-amber-300">
                          {w}
                        </p>
                      ))}
                      {r.created_id && (
                        <Link href={`/studio/content/details?type=${TYPE_PATH[imp.content_type]}&id=${r.created_id}`} className="text-red-400 hover:underline">
                          Open draft
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pager meta={state.meta} onPage={setPage} />
      </Card>
    </div>
  );
}

export default function ImportPage() {
  const { can } = useAuth();
  const canUpload = can("content.upload");
  const [openId, setOpenId] = useState(null);
  const [tick, setTick] = useState(0);
  const [state, setState] = useState({ key: null });
  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let live = true;
    Promise.all([getImportOptions(), getImports()])
      .then(([o, l]) => live && setState({ key: tick, options: o.data, imports: l.data }))
      .catch((err) => live && setState({ key: tick, error: errorMessage(err, "Couldn't load imports.") }));
    return () => {
      live = false;
    };
  }, [tick]);

  return (
    <div className="space-y-6 p-6">
      <PageHeader title="Bulk import" subtitle="Add many titles at once from a spreadsheet. Everything is created as a draft; nothing is published automatically." />

      {openId ? (
        <ImportDetail
          id={openId}
          canUpload={canUpload}
          onBack={() => {
            setOpenId(null);
            reload();
          }}
        />
      ) : (
        <>
          <ErrorBox>{state.error}</ErrorBox>
          {!state.options && !state.error && <Loader2 size={18} className="animate-spin text-zinc-500" />}
          {state.options && canUpload && <NewImport options={state.options} onCreated={setOpenId} />}
          {state.options && !canUpload && <p className="text-xs text-zinc-500">You can see imports, but adding titles needs the “Upload content” permission.</p>}
          {state.imports && (
            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold">Previous imports</h2>
              {state.imports.length === 0 ? (
                <Empty>No imports yet.</Empty>
              ) : (
                <div className="divide-y divide-[#222]">
                  {state.imports.map((i) => {
                    const st = STATUS[i.status] || { tone: "zinc", label: i.status };
                    return (
                      <button key={i.id} type="button" onClick={() => setOpenId(i.id)} className="flex w-full flex-wrap items-center justify-between gap-2 py-2.5 text-left hover:bg-[#1f1f1f]">
                        <div>
                          <p className="text-sm text-zinc-200">{i.filename}</p>
                          <p className="text-[11px] text-zinc-500">
                            {i.content_type} · {i.total_rows} rows · {formatDateTime(i.created_at)}
                            {i.created_by ? ` · ${i.created_by}` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                          {i.imported_rows > 0 && <span>{i.imported_rows} imported</span>}
                          <Badge tone={st.tone}>{st.label}</Badge>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  );
}
