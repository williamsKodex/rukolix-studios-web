"use client";

import { useEffect, useState } from "react";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getNotificationPreferences,
  saveNotificationPreferences,
} from "@/lib/api/studioOperations";
import { PageHeader, Tabs, Card, ErrorBox, Notice, Empty, Button, Pager, formatDateTime, errorMessage } from "@/Components/studio/operations/ui";

/*
 * Notification centre and preferences (Studios Phase 7, spec §17). Each
 * person on the team has their own preferences; team members only see
 * notifications their permissions allow.
 */

function Inbox() {
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ key: "" });
  const [error, setError] = useState(null);
  const key = `${page}:${version}`;

  useEffect(() => {
    let cancelled = false;
    getNotifications({ page })
      .then((res) => !cancelled && setState({ key, res }))
      .catch((err) => !cancelled && setState({ key, error: errorMessage(err, "Couldn't load notifications.") }));
    return () => {
      cancelled = true;
    };
  }, [page, key]);

  const items = state.res?.data || [];
  const run = (fn) =>
    fn()
      .then(() => setVersion((v) => v + 1))
      .catch((err) => setError(errorMessage(err, "That didn't work.")));

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="secondary" disabled={!items.some((n) => !n.read_at)} onClick={() => run(markAllNotificationsRead)}>
          Mark all as read
        </Button>
      </div>
      <ErrorBox>{state.error || error}</ErrorBox>
      {state.key !== key && !state.res && <div className="h-32 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />}
      {state.res && items.length === 0 && <Empty>You have no notifications.</Empty>}
      {items.length > 0 && (
        <Card>
          {items.map((n) => (
            <div key={n.id} className={`flex gap-3 border-b border-[#272727] px-5 py-3 last:border-b-0 ${n.read_at ? "" : "bg-[#1c1c1c]"}`}>
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read_at ? "bg-transparent" : "bg-red-500"}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-zinc-400">{n.message}</p>
                <p className="mt-1 text-[11px] text-zinc-600">{formatDateTime(n.created_at)}</p>
              </div>
              {!n.read_at && (
                <Button variant="ghost" onClick={() => run(() => markNotificationRead(n.id))}>
                  Mark read
                </Button>
              )}
            </div>
          ))}
        </Card>
      )}
      <Pager meta={state.res ? { current_page: state.res.current_page, last_page: state.res.last_page } : null} onPage={setPage} />
    </div>
  );
}

function Preferences() {
  const [state, setState] = useState(null);
  const [rows, setRows] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getNotificationPreferences()
      .then((res) => {
        if (cancelled) return;
        setState({ ok: true });
        setRows(res.data);
      })
      .catch((err) => !cancelled && setState({ error: errorMessage(err, "Couldn't load your preferences.") }));
    return () => {
      cancelled = true;
    };
  }, []);

  const set = (category, field, value) => setRows((r) => r.map((x) => (x.category === category ? { ...x, [field]: value } : x)));

  const save = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const res = await saveNotificationPreferences(rows.map(({ category, in_app, email }) => ({ category, in_app, email })));
      setRows(res.data);
      setNotice("Preferences saved.");
    } catch (err) {
      setState({ ok: true, error: errorMessage(err, "Couldn't save.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <ErrorBox>{state?.error}</ErrorBox>
      <Notice>{notice}</Notice>
      {rows && (
        <Card>
          <div className="grid grid-cols-[1fr_80px_80px] gap-2 border-b border-[#272727] px-5 py-3 text-xs font-semibold text-zinc-400">
            <span>Category</span>
            <span className="text-center">In Studio</span>
            <span className="text-center">Email</span>
          </div>
          {rows.map((r) => (
            <div key={r.category} className="grid grid-cols-[1fr_80px_80px] items-center gap-2 border-b border-[#272727] px-5 py-3 last:border-b-0">
              <div>
                <p className="text-sm">{r.label}</p>
                {r.email_note && <p className="text-[11px] text-zinc-500">{r.email_note}</p>}
                {r.in_app_locked && <p className="text-[11px] text-zinc-500">Always shown in Studio.</p>}
              </div>
              <input
                type="checkbox"
                aria-label={`${r.label} in Studio`}
                className="mx-auto accent-red-600"
                checked={r.in_app}
                disabled={r.in_app_locked}
                onChange={(e) => set(r.category, "in_app", e.target.checked)}
              />
              <input
                type="checkbox"
                aria-label={`${r.label} by email`}
                className="mx-auto accent-red-600"
                checked={r.email}
                onChange={(e) => set(r.category, "email", e.target.checked)}
              />
            </div>
          ))}
        </Card>
      )}
      {rows && (
        <div className="flex justify-end">
          <Button onClick={save} disabled={busy}>
            {busy ? "Saving…" : "Save preferences"}
          </Button>
        </div>
      )}
    </div>
  );
}

export default function NotificationsPage() {
  const [tab, setTab] = useState("inbox");

  return (
    <div className="mx-auto max-w-[900px] space-y-6 text-zinc-100">
      <PageHeader title="Notifications" subtitle="What happened in your Studio, and how you'd like to hear about it" />
      <Tabs
        tabs={[
          { value: "inbox", label: "All notifications" },
          { value: "preferences", label: "Preferences" },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "inbox" ? <Inbox /> : <Preferences />}
    </div>
  );
}
