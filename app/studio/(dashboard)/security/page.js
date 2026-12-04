"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getSessions, revokeSession, getLogins, getAudit, changeMyPassword } from "@/lib/api/studioOperations";
import { changePassword } from "@/lib/api/distributorAuth";
import { PageHeader, Tabs, Card, ErrorBox, Notice, Empty, Button, Field, inputClass, Badge, Pager, formatDateTime, errorMessage } from "@/Components/studio/operations/ui";

/*
 * Security and audit (Studios Phase 7, spec §13 and §15). The owner sees
 * every session and sign-in on the account; a team member sees their own.
 * The audit trail is read-only.
 */

function useLoad(loader, key) {
  const [state, setState] = useState({ key: null });
  useEffect(() => {
    let cancelled = false;
    loader()
      .then((res) => !cancelled && setState({ key, res }))
      .catch((err) => !cancelled && setState({ key, error: errorMessage(err, "Couldn't load this.") }));
    return () => {
      cancelled = true;
    };
    // The loader changes with `key`; `key` is the dependency that matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { ...state, loading: state.key !== key };
}

function Sessions() {
  const [version, setVersion] = useState(0);
  const [error, setError] = useState(null);
  const { res, error: loadError, loading } = useLoad(getSessions, version);

  return (
    <div className="space-y-3">
      <p className="text-xs text-zinc-400">Devices and browsers that are signed in. Sign out any you don&apos;t recognise, then change the password.</p>
      <ErrorBox>{loadError || error}</ErrorBox>
      {loading && !res && <div className="h-24 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />}
      {res && (
        <Card>
          {res.data.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 border-b border-[#272727] px-5 py-3 last:border-b-0">
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  {s.who} <span className="text-xs text-zinc-500">· {s.name}</span>
                </p>
                <p className="text-xs text-zinc-500">
                  Signed in {formatDateTime(s.created_at)} · last active {s.last_used_at ? formatDateTime(s.last_used_at) : "not yet"}
                </p>
              </div>
              {s.is_current ? (
                <Badge tone="green">This session</Badge>
              ) : (
                <Button
                  variant="danger"
                  onClick={() =>
                    revokeSession(s.id)
                      .then(() => setVersion((v) => v + 1))
                      .catch((err) => setError(errorMessage(err, "Couldn't sign it out.")))
                  }
                >
                  Sign out
                </Button>
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

function Logins() {
  const [page, setPage] = useState(1);
  const { res, error, loading } = useLoad(() => getLogins(page), page);

  return (
    <div className="space-y-3">
      <ErrorBox>{error}</ErrorBox>
      {loading && !res && <div className="h-24 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />}
      {res && res.data.length === 0 && <Empty>No sign-ins recorded yet.</Empty>}
      {res && res.data.length > 0 && (
        <Card>
          {res.data.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center gap-3 border-b border-[#272727] px-5 py-3 text-sm last:border-b-0">
              <Badge tone={e.success ? "green" : "red"}>{e.success ? "Signed in" : "Failed"}</Badge>
              <span className="min-w-0 flex-1">
                {e.who}
                {e.reason && <span className="text-xs text-zinc-500"> · {e.reason}</span>}
              </span>
              <span className="text-xs text-zinc-500">{[e.device, e.ip].filter(Boolean).join(" · ")}</span>
              <span className="w-40 text-right text-xs text-zinc-500">{formatDateTime(e.at)}</span>
            </div>
          ))}
        </Card>
      )}
      <Pager meta={res?.meta} onPage={setPage} />
    </div>
  );
}

const SOURCES = [
  { value: "", label: "Everything" },
  { value: "content", label: "Content" },
  { value: "finance", label: "Finance" },
  { value: "account", label: "Team and account" },
];

function Audit() {
  const { can } = useAuth();
  const [page, setPage] = useState(1);
  const [source, setSource] = useState("");
  const { res, error, loading } = useLoad(() => getAudit({ page, source }), `${page}:${source}`);
  const sources = SOURCES.filter((s) => (s.value === "content" ? can("content.view") : s.value === "finance" ? can("earnings.view") : true));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-zinc-400">Every recorded change to your content, money and account. Records can&apos;t be edited or deleted.</p>
        <select
          className={`${inputClass} max-w-[200px]`}
          value={source}
          onChange={(e) => {
            setSource(e.target.value);
            setPage(1);
          }}
        >
          {sources.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <ErrorBox>{error}</ErrorBox>
      {loading && !res && <div className="h-24 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />}
      {res && res.data.length === 0 && <Empty>Nothing recorded yet.</Empty>}
      {res && res.data.length > 0 && (
        <Card>
          {res.data.map((r) => (
            <div key={r.id} className="flex flex-wrap items-start gap-3 border-b border-[#272727] px-5 py-3 last:border-b-0">
              <Badge tone={r.source === "finance" ? "amber" : r.source === "content" ? "blue" : "zinc"}>{r.source}</Badge>
              <div className="min-w-0 flex-1">
                <p className="text-sm">{r.label}</p>
                {r.summary && <p className="text-xs text-zinc-400">{r.summary}</p>}
              </div>
              <div className="text-right text-xs text-zinc-500">
                <p>{r.by}</p>
                <p>{formatDateTime(r.at)}</p>
              </div>
            </div>
          ))}
        </Card>
      )}
      <Pager meta={res?.meta} onPage={setPage} />
    </div>
  );
}

function Password() {
  const { isOwner } = useAuth();
  const [form, setForm] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await (isOwner ? changePassword(form) : changeMyPassword(form));
      setNotice(res?.message || "Password updated.");
      setForm({ current_password: "", password: "", password_confirmation: "" });
    } catch (err) {
      setError(errorMessage(err, "Couldn't change the password."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="max-w-md p-5">
      <form onSubmit={submit} className="space-y-3">
        <p className="text-xs text-zinc-400">
          {isOwner ? "The account owner password. Changing it emails a security alert." : "Your own password. Your other sessions will be signed out."}
        </p>
        <Field label="Current password">
          <input type="password" required className={inputClass} value={form.current_password} onChange={(e) => setForm({ ...form, current_password: e.target.value })} />
        </Field>
        <Field label="New password" hint="At least 8 characters.">
          <input type="password" required minLength={8} className={inputClass} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <Field label="Confirm new password">
          <input
            type="password"
            required
            minLength={8}
            className={inputClass}
            value={form.password_confirmation}
            onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
          />
        </Field>
        <ErrorBox>{error}</ErrorBox>
        <Notice>{notice}</Notice>
        <div className="flex justify-end">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Change password"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function SecurityPage() {
  const { can } = useAuth();
  const [tab, setTab] = useState("sessions");
  const tabs = [
    { value: "sessions", label: "Active sessions" },
    { value: "logins", label: "Sign-in history" },
    ...(can("audit.view") ? [{ value: "audit", label: "Audit trail" }] : []),
    { value: "password", label: "Password" },
  ];

  return (
    <div className="mx-auto max-w-[1000px] space-y-6 text-zinc-100">
      <PageHeader title="Security & audit" subtitle="Who is signed in, sign-in history, and the record of changes" />
      <Tabs tabs={tabs} value={tab} onChange={setTab} />
      {tab === "sessions" && <Sessions />}
      {tab === "logins" && <Logins />}
      {tab === "audit" && <Audit />}
      {tab === "password" && <Password />}
    </div>
  );
}
