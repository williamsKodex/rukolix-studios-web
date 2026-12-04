"use client";

import { useEffect, useState } from "react";
import { Upload, Download, Lock, Archive, ArrowLeft, FileText } from "lucide-react";
import {
  getDocuments,
  getDocument,
  uploadDocument,
  uploadDocumentVersion,
  updateDocument,
  archiveDocument,
  downloadDocument,
} from "@/lib/api/studioOperations";
import { PageHeader, Card, ErrorBox, Empty, Button, Field, inputClass, Badge, formatDate, formatDateTime, formatBytes, errorMessage } from "@/Components/studio/operations/ui";
import DocumentExtraction from "@/Components/studio/ai/DocumentExtraction";
import { useAuth } from "@/context/AuthContext";

/*
 * Document vault (Studios Phase 7, spec §18): contracts, licences, tax and
 * company papers, with versions, expiry dates, restricted documents and a
 * download history. Files are stored privately.
 */

const EXPIRY = {
  expired: { tone: "red", label: "Expired" },
  expiring: { tone: "amber", label: "Expires soon" },
  valid: { tone: "green", label: "Valid" },
};

function UploadForm({ meta, onDone, onCancel }) {
  const [form, setForm] = useState({ title: "", category: "contract", description: "", expires_at: "", restricted: false, note: "" });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("category", form.category);
    if (form.description) fd.append("description", form.description);
    if (form.expires_at) fd.append("expires_at", form.expires_at);
    if (form.note) fd.append("note", form.note);
    fd.append("restricted", form.restricted ? "1" : "0");
    fd.append("file", file);
    try {
      const res = await uploadDocument(fd);
      onDone(res.data.id);
    } catch (err) {
      setError(errorMessage(err, "Couldn't upload the document."));
      setBusy(false);
    }
  };

  return (
    <Card className="p-5">
      <form onSubmit={submit} className="space-y-4">
        <h2 className="text-sm font-semibold">Add a document</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Title">
            <input required maxLength={200} className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Category">
            <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {meta.categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Expiry date (optional)" hint={`You'll be reminded ${meta.expiring_days} days and 7 days before.`}>
            <input type="date" className={inputClass} value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} />
          </Field>
          <Field label="File" hint={`PDF, Office, image, text or ZIP, up to ${meta.max_mb} MB.`}>
            <input type="file" required className="text-xs text-zinc-400" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </Field>
        </div>
        <Field label="Description (optional)">
          <textarea rows={2} maxLength={2000} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        {meta.can_restrict && (
          <label className="flex items-start gap-2 text-xs text-zinc-300">
            <input type="checkbox" className="mt-0.5 accent-red-600" checked={form.restricted} onChange={(e) => setForm({ ...form, restricted: e.target.checked })} />
            <span>
              Restricted: only the account owner and team members allowed to see restricted documents can find or open it.
            </span>
          </label>
        )}
        <ErrorBox>{error}</ErrorBox>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || !file}>
            {busy ? "Uploading…" : "Upload"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function DocumentView({ id, meta, onBack }) {
  const { can } = useAuth();
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ v: -1 });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    let cancelled = false;
    getDocument(id)
      .then((res) => !cancelled && setState({ v: version, d: res.data }))
      .catch((err) => !cancelled && setState({ v: version, error: errorMessage(err, "Couldn't load the document.") }));
    return () => {
      cancelled = true;
    };
  }, [id, version]);

  const d = state.d;
  const run = async (fn) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      setFile(null);
      setNote("");
      setVersion((v) => v + 1);
    } catch (err) {
      setError(errorMessage(err, "That didn't work."));
    } finally {
      setBusy(false);
    }
  };
  const get = (v, name) => downloadDocument(id, v, name).then(() => setVersion((x) => x + 1)).catch((err) => setError(err.message));

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200">
        <ArrowLeft size={14} /> All documents
      </button>
      <ErrorBox>{state.error || error}</ErrorBox>
      {d && (
        <>
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-zinc-500">{d.category_label}</p>
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  {d.restricted && <Lock size={15} className="text-amber-400" />} {d.title}
                </h2>
                {d.description && <p className="mt-1 text-sm text-zinc-400">{d.description}</p>}
                <p className="mt-2 text-xs text-zinc-500">
                  Version {d.current_version} · expires {d.expires_at ? formatDate(d.expires_at) : "never"}
                  {d.archived && " · archived"}
                </p>
              </div>
              <div className="flex gap-2">
                {d.expiry_status && <Badge tone={EXPIRY[d.expiry_status].tone}>{EXPIRY[d.expiry_status].label}</Badge>}
                <Button onClick={() => get(null, d.file?.name)} className="flex items-center gap-2">
                  <Download size={14} /> Download
                </Button>
              </div>
            </div>
            {meta.can_manage && !d.archived && (
              <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-[#272727] pt-4">
                <Field label="Expiry date">
                  <input
                    type="date"
                    className={inputClass}
                    defaultValue={d.expires_at || ""}
                    onBlur={(e) => e.target.value !== (d.expires_at || "") && run(() => updateDocument(id, { expires_at: e.target.value || null }))}
                  />
                </Field>
                {meta.can_restrict && (
                  <Button variant="secondary" disabled={busy} onClick={() => run(() => updateDocument(id, { restricted: !d.restricted }))}>
                    {d.restricted ? "Make visible to the team" : "Make restricted"}
                  </Button>
                )}
                <Button
                  variant="danger"
                  disabled={busy}
                  className="flex items-center gap-1"
                  onClick={() => window.confirm("Archive this document? It stays in the vault under Archived.") && run(() => archiveDocument(id))}
                >
                  <Archive size={14} /> Archive
                </Button>
              </div>
            )}
          </Card>

          {meta.can_manage && !d.archived && (
            <Card className="p-5">
              <h3 className="mb-3 text-sm font-semibold">Upload a new version</h3>
              <div className="flex flex-wrap items-end gap-3">
                <input type="file" className="text-xs text-zinc-400" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                <input className={`${inputClass} max-w-xs`} placeholder="What changed (optional)" maxLength={255} value={note} onChange={(e) => setNote(e.target.value)} />
                <Button
                  disabled={busy || !file}
                  onClick={() => {
                    const fd = new FormData();
                    fd.append("file", file);
                    if (note) fd.append("note", note);
                    run(() => uploadDocumentVersion(id, fd));
                  }}
                >
                  Upload version
                </Button>
              </div>
            </Card>
          )}

          {can("ai.use") && <DocumentExtraction sourceType="vault_document" sourceId={id} canReview={meta.can_manage} />}

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h3 className="mb-3 text-sm font-semibold">Versions</h3>
              <div className="space-y-2">
                {d.versions.map((v) => (
                  <div key={v.version} className="flex items-center gap-3 text-xs">
                    <span className="w-8 font-semibold text-zinc-300">v{v.version}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-zinc-300">{v.name}</p>
                      <p className="text-zinc-500">
                        {formatBytes(v.size)} · {v.uploaded_by} · {formatDateTime(v.uploaded_at)}
                        {v.note && ` · ${v.note}`}
                      </p>
                    </div>
                    <Button variant="ghost" onClick={() => get(v.version, v.name)} title="Download this version">
                      <Download size={14} />
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-5">
              <h3 className="mb-3 text-sm font-semibold">Download history</h3>
              {d.downloads.length === 0 && <p className="text-xs text-zinc-500">Nobody has downloaded it yet.</p>}
              <div className="space-y-1">
                {d.downloads.map((x, i) => (
                  <p key={i} className="text-xs text-zinc-400">
                    {x.by} downloaded v{x.version} · {formatDateTime(x.at)}
                  </p>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

export default function DocumentsPage() {
  const [category, setCategory] = useState("");
  const [archived, setArchived] = useState(false);
  const [selected, setSelected] = useState(null);
  const [adding, setAdding] = useState(false);
  const [state, setState] = useState({ key: "" });
  const key = `${category}:${archived}:${selected}:${adding}`;

  useEffect(() => {
    let cancelled = false;
    getDocuments({ ...(category ? { category } : {}), ...(archived ? { archived: 1 } : {}) })
      .then((res) => !cancelled && setState({ key, docs: res.data, meta: res.meta }))
      .catch((err) => !cancelled && setState({ key, error: errorMessage(err, "Couldn't load your documents.") }));
    return () => {
      cancelled = true;
    };
  }, [category, archived, key]);

  const meta = state.meta;

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 text-zinc-100">
      <PageHeader title="Documents" subtitle="Your contracts, licences and business documents, kept privately with every version">
        {meta?.can_manage && !adding && !selected && (
          <Button onClick={() => setAdding(true)} className="flex items-center gap-2">
            <Upload size={15} /> Add document
          </Button>
        )}
      </PageHeader>

      {adding && meta && (
        <UploadForm
          meta={meta}
          onCancel={() => setAdding(false)}
          onDone={(id) => {
            setAdding(false);
            setSelected(id);
          }}
        />
      )}
      {selected && meta && <DocumentView id={selected} meta={meta} onBack={() => setSelected(null)} />}

      {!selected && !adding && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <select className={`${inputClass} max-w-xs`} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {meta?.categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs text-zinc-400">
              <input type="checkbox" className="accent-red-600" checked={archived} onChange={(e) => setArchived(e.target.checked)} /> Show archived
            </label>
          </div>
          <ErrorBox>{state.error}</ErrorBox>
          {state.key !== key && !state.docs && <div className="h-32 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />}
          {state.docs?.length === 0 && <Empty>No documents yet.</Empty>}
          {state.docs?.length > 0 && (
            <Card>
              {state.docs.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setSelected(d.id)}
                  className="flex w-full flex-wrap items-center gap-3 border-b border-[#272727] px-5 py-3 text-left last:border-b-0 hover:bg-[#1f1f1f]"
                >
                  <FileText size={16} className="text-zinc-500" />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {d.restricted && <Lock size={12} className="mr-1 inline text-amber-400" />}
                    {d.title}
                  </span>
                  <span className="text-xs text-zinc-500">{d.category_label}</span>
                  <span className="text-xs text-zinc-500">v{d.current_version}</span>
                  {d.expiry_status && <Badge tone={EXPIRY[d.expiry_status].tone}>{EXPIRY[d.expiry_status].label}</Badge>}
                  <span className="w-28 text-right text-xs text-zinc-500">{formatDate(d.updated_at)}</span>
                </button>
              ))}
            </Card>
          )}
        </>
      )}
    </div>
  );
}
