"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Paperclip, Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  getSupportOptions,
  getTickets,
  getTicket,
  openTicket,
  replyToTicket,
  closeTicket,
  reopenTicket,
  downloadTicketAttachment,
} from "@/lib/api/studioOperations";
import { PageHeader, Tabs, Card, ErrorBox, Empty, Button, Field, inputClass, Badge, Pager, formatDateTime, formatBytes, errorMessage } from "@/Components/studio/operations/ui";

/* Support centre (Studios Phase 7, spec §16): tickets with Rukolix support. */

const STATUS_TONE = { open: "amber", awaiting_rukolix: "amber", awaiting_partner: "blue", resolved: "green", closed: "zinc" };
const FILTERS = [
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
  { value: "", label: "All" },
];

function Attachments({ files, onChange, max }) {
  return (
    <div className="space-y-1">
      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200">
        <Paperclip size={14} /> Attach files (up to {max.count}, {max.mb} MB each)
        <input
          type="file"
          multiple
          className="hidden"
          onChange={(e) => onChange([...files, ...Array.from(e.target.files || [])].slice(0, max.count))}
        />
      </label>
      {files.map((f, i) => (
        <div key={i} className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="truncate">{f.name}</span>
          <span className="text-zinc-600">{formatBytes(f.size)}</span>
          <button type="button" className="text-red-400" onClick={() => onChange(files.filter((_, j) => j !== i))}>
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

function NewTicket({ options, onDone, onCancel }) {
  const [form, setForm] = useState({ subject: "", category: "technical", priority: "normal", body: "", related_type: "", related_ref: "" });
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
    files.forEach((f) => fd.append("attachments[]", f));
    try {
      const res = await openTicket(fd);
      onDone(res.data.id);
    } catch (err) {
      setError(errorMessage(err, "Couldn't open the ticket."));
      setBusy(false);
    }
  };

  return (
    <Card className="p-5">
      <form onSubmit={submit} className="space-y-4">
        <h2 className="text-sm font-semibold">New support ticket</h2>
        <Field label="Subject">
          <input required maxLength={200} className={inputClass} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="What is it about?">
            <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {options.categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Priority">
            <select className={inputClass} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {options.priorities.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Related to (optional)">
            <select className={inputClass} value={form.related_type} onChange={(e) => setForm({ ...form, related_type: e.target.value })}>
              <option value="">Nothing specific</option>
              {options.related_types.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          {form.related_type && (
            <Field label="Title, contract or payout reference">
              <input maxLength={60} className={inputClass} value={form.related_ref} onChange={(e) => setForm({ ...form, related_ref: e.target.value })} />
            </Field>
          )}
        </div>
        <Field label="Describe the problem">
          <textarea required rows={6} maxLength={10000} className={inputClass} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </Field>
        <Attachments files={files} onChange={setFiles} max={{ count: options.max_attachments, mb: options.max_attachment_mb }} />
        <ErrorBox>{error}</ErrorBox>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Sending…" : "Open ticket"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function TicketView({ id, options, canManage, onBack }) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ v: -1 });
  const [body, setBody] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getTicket(id)
      .then((res) => !cancelled && setState({ v: version, t: res.data }))
      .catch((err) => !cancelled && setState({ v: version, error: errorMessage(err, "Couldn't load the ticket.") }));
    return () => {
      cancelled = true;
    };
  }, [id, version]);

  const t = state.t;
  const run = async (fn) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      setBody("");
      setFiles([]);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(errorMessage(err, "That didn't work."));
    } finally {
      setBusy(false);
    }
  };

  const send = (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("body", body);
    files.forEach((f) => fd.append("attachments[]", f));
    run(() => replyToTicket(id, fd));
  };

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200">
        <ArrowLeft size={14} /> All tickets
      </button>
      <ErrorBox>{state.error || error}</ErrorBox>
      {t && (
        <>
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-zinc-500">{t.number}</p>
                <h2 className="text-lg font-semibold">{t.subject}</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  {t.category_label} · {t.priority} priority · opened {formatDateTime(t.created_at)}
                  {t.related_type && ` · ${t.related_type} ${t.related_ref || ""}`}
                </p>
              </div>
              <Badge tone={STATUS_TONE[t.status]}>{t.status_label}</Badge>
            </div>
            {t.resolution && (
              <div className="mt-4 rounded-lg bg-emerald-950/30 p-3 text-sm text-emerald-200">
                <p className="text-xs font-semibold">Resolution</p>
                <p className="whitespace-pre-line">{t.resolution}</p>
              </div>
            )}
          </Card>

          <div className="space-y-3">
            {t.messages.map((m) =>
              m.event && m.event !== "resolved" ? (
                <p key={m.id} className="text-center text-xs text-zinc-500">
                  {m.body} · {formatDateTime(m.at)}
                </p>
              ) : (
                <Card key={m.id} className={`p-4 ${m.is_staff ? "border-sky-900/50 bg-sky-950/20" : ""}`}>
                  <div className="mb-2 flex justify-between text-xs text-zinc-500">
                    <span className="font-semibold text-zinc-300">{m.from}</span>
                    <span>{formatDateTime(m.at)}</span>
                  </div>
                  <p className="whitespace-pre-line text-sm text-zinc-200">{m.body}</p>
                  {m.attachments.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.attachments.map((a) => (
                        <button
                          key={a.index}
                          onClick={() => downloadTicketAttachment(t.id, m.id, a.index, a.name).catch((err) => setError(err.message))}
                          className="flex items-center gap-1 rounded-lg bg-[#272727] px-2 py-1 text-xs text-zinc-300 hover:bg-[#333]"
                        >
                          <Paperclip size={12} /> {a.name} <span className="text-zinc-500">{formatBytes(a.size)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </Card>
              )
            )}
          </div>

          {canManage && t.status !== "closed" && (
            <Card className="p-4">
              <form onSubmit={send} className="space-y-3">
                <textarea
                  required
                  rows={4}
                  maxLength={10000}
                  className={inputClass}
                  placeholder={t.status === "resolved" ? "Replying reopens this ticket" : "Write a reply"}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
                <Attachments files={files} onChange={setFiles} max={{ count: options.max_attachments, mb: options.max_attachment_mb }} />
                <div className="flex justify-end gap-2">
                  {t.status !== "resolved" && (
                    <Button type="button" variant="secondary" disabled={busy} onClick={() => window.confirm("Close this ticket?") && run(() => closeTicket(id))}>
                      Close ticket
                    </Button>
                  )}
                  <Button type="submit" disabled={busy || !body.trim()}>
                    Send reply
                  </Button>
                </div>
              </form>
            </Card>
          )}
          {canManage && t.can_reopen && t.status === "closed" && (
            <div className="flex justify-end">
              <Button variant="secondary" disabled={busy} onClick={() => run(() => reopenTicket(id))}>
                Reopen ticket
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function SupportPage() {
  const { can } = useAuth();
  const [filter, setFilter] = useState("open");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [options, setOptions] = useState(null);
  const [state, setState] = useState({ key: "" });
  const key = `${filter}:${page}:${selected}:${creating}`;

  useEffect(() => {
    let cancelled = false;
    getSupportOptions()
      .then((res) => !cancelled && setOptions(res.data))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    getTickets({ status: filter, page })
      .then((res) => !cancelled && setState({ key, list: res }))
      .catch((err) => !cancelled && setState({ key, error: errorMessage(err, "Couldn't load tickets.") }));
    return () => {
      cancelled = true;
    };
  }, [filter, page, key]);

  const canManage = can("support.manage");

  return (
    <div className="mx-auto max-w-[1000px] space-y-6 text-zinc-100">
      <PageHeader title="Support" subtitle="Ask Rukolix for help and follow your requests">
        {canManage && options && !creating && !selected && (
          <Button onClick={() => setCreating(true)} className="flex items-center gap-2">
            <Plus size={15} /> New ticket
          </Button>
        )}
      </PageHeader>

      {creating && options && (
        <NewTicket
          options={options}
          onCancel={() => setCreating(false)}
          onDone={(id) => {
            setCreating(false);
            setSelected(id);
          }}
        />
      )}

      {selected && options && <TicketView id={selected} options={options} canManage={canManage} onBack={() => setSelected(null)} />}

      {!selected && !creating && (
        <>
          <Tabs
            tabs={FILTERS}
            value={filter}
            onChange={(v) => {
              setFilter(v);
              setPage(1);
            }}
          />
          <ErrorBox>{state.error}</ErrorBox>
          {state.key !== key && !state.list && <div className="h-32 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />}
          {state.list?.data.length === 0 && <Empty>No tickets here.</Empty>}
          {state.list?.data.length > 0 && (
            <Card>
              {state.list.data.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelected(t.id)}
                  className="flex w-full flex-wrap items-center gap-3 border-b border-[#272727] px-5 py-3 text-left last:border-b-0 hover:bg-[#1f1f1f]"
                >
                  <span className="w-24 text-xs text-zinc-500">{t.number}</span>
                  <span className="min-w-0 flex-1 truncate text-sm">{t.subject}</span>
                  <span className="text-xs text-zinc-500">{t.category_label}</span>
                  <Badge tone={STATUS_TONE[t.status]}>{t.status_label}</Badge>
                  <span className="w-36 text-right text-xs text-zinc-500">{formatDateTime(t.updated_at)}</span>
                </button>
              ))}
            </Card>
          )}
          <Pager meta={state.list?.meta} onPage={setPage} />
        </>
      )}
    </div>
  );
}
