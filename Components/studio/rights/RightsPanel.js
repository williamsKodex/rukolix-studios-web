"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, FileText, History, Info, ShieldCheck } from "lucide-react";
import { cancelRightsRequest, downloadRightsDocument, getTitleRights } from "@/lib/api/studioRights";
import { ContractForm, RequestForm } from "./RightsForms";
import { MEDIA, RightsBadge, fmtDate, territoryText, windowText } from "./shared";
import DocumentExtraction from "@/Components/studio/ai/DocumentExtraction";
import { useAuth } from "@/context/AuthContext";

const LEVEL = {
  danger: "border-red-500/30 bg-red-500/10 text-red-200",
  warning: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  info: "border-white/[0.08] bg-white/[0.03] text-zinc-300",
};

function Terms({ c, onError }) {
  const { can } = useAuth();
  const [reading, setReading] = useState(null);
  const rows = [
    ["Copyright owner", c.rights_owner || "—"],
    ["Rights holder", c.rights_holder || "—"],
    ["Exclusivity", c.exclusivity === "exclusive" ? "Exclusive to Rukolix" : "Non-exclusive"],
    ["Media rights", c.media_rights.map((m) => MEDIA[m] || m).join(", ") || "—"],
    ["Territories", territoryText(c.territory_mode, c.territory_countries)],
    ["Licence window", windowText(c.starts_at, c.ends_at)],
    ["Your revenue share", c.revenue_share_percent !== null ? `${c.revenue_share_percent}% of the title's earnings` : "Your account's standard rate"],
  ];
  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-zinc-500">{k}</dt>
            <dd className="text-zinc-200">{v}</dd>
          </div>
        ))}
      </dl>
      {c.chain_of_title && <p className="whitespace-pre-line text-xs text-zinc-400">Chain of title: {c.chain_of_title}</p>}
      {c.documents.length > 0 && (
        <ul className="space-y-1">
          {c.documents.map((d) => (
            <li key={d.id} className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className="flex items-center gap-2 text-xs text-zinc-300 hover:text-red-400" onClick={() => downloadRightsDocument(c.id, d).catch((e) => onError(e.message))}>
                  <FileText size={13} className="text-zinc-500" /> {d.name}
                </button>
                {can("ai.use") && (
                  <button type="button" className="text-[11px] text-zinc-500 hover:text-zinc-300" onClick={() => setReading(reading === d.id ? null : d.id)}>
                    {reading === d.id ? "Hide key terms" : "Key terms (AI)"}
                  </button>
                )}
              </div>
              {reading === d.id && <DocumentExtraction sourceType="rights_document" sourceId={c.id} documentId={String(d.id)} canReview={can("rights.manage")} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * The Rights tab on a title: approved terms, the draft being prepared,
 * renewal/amendment/withdrawal requests and every earlier version.
 */
export default function RightsPanel({ type, id }) {
  const key = `${type}:${id}`;
  const [state, setState] = useState({ key: null, data: null, error: null });
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState(false);
  const [requestKind, setRequestKind] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getTitleRights(type, id)
      .then((data) => !cancelled && setState({ key, data, error: null }))
      .catch((err) => !cancelled && setState({ key, data: null, error: err.message || "Couldn't load the rights." }));
    return () => {
      cancelled = true;
    };
  }, [type, id, key, reload]);

  const refresh = useCallback(() => setReload((n) => n + 1), []);

  if (state.key !== key) {
    return <div className="h-48 animate-pulse rounded-2xl border border-[#272727] bg-[#181818]" />;
  }
  if (state.error) return <p className="text-sm text-red-400">{state.error}</p>;

  const { active, open, versions, requests, warnings, can_start: canStart, title } = state.data;
  const pending = requests.find((r) => r.status === "pending");
  const showForm = (open && open.editable) || (canStart && editing);

  return (
    <div className="space-y-6">
      {notice && <p className="text-sm text-red-400">{notice}</p>}

      {warnings.length > 0 && (
        <div className="space-y-2">
          {warnings.map((w) => (
            <div key={w.code} className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${LEVEL[w.level] || LEVEL.info}`}>
              {w.level === "info" ? <Info size={15} className="mt-0.5 shrink-0" /> : <AlertTriangle size={15} className="mt-0.5 shrink-0" />}
              {w.message}
            </div>
          ))}
        </div>
      )}

      {active && (
        <section className="rounded-2xl border border-[#272727] bg-[#181818] p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <ShieldCheck size={18} className="text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">Approved rights · version {active.version}</h2>
            <RightsBadge state={active.days_left !== null && active.days_left <= Math.max(30, active.renewal_notice_days) ? "expiring" : "active"} />
            {active.days_left !== null && <span className="text-xs text-zinc-500">{active.days_left >= 0 ? `${active.days_left} days left` : "ended"}</span>}
          </div>
          <Terms c={active} onError={setNotice} />

          {pending ? (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-sm text-sky-200">
              {pending.type_label} request with Rukolix since {fmtDate(pending.created_at?.slice(0, 10))}.
              <button
                type="button"
                className="ml-auto text-xs font-semibold text-sky-300 hover:text-white"
                onClick={() => cancelRightsRequest(pending.id).then(refresh).catch((e) => setNotice(e.message))}
              >
                Cancel request
              </button>
            </div>
          ) : requestKind ? (
            <div className="mt-5">
              <RequestForm
                kind={requestKind}
                contract={active}
                onCancel={() => setRequestKind(null)}
                onDone={() => {
                  setRequestKind(null);
                  refresh();
                }}
              />
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap gap-2 border-t border-white/[0.06] pt-4">
              {[
                ["renewal", "Request renewal"],
                ["amendment", "Request amendment"],
                ["withdrawal", "Request withdrawal"],
              ].map(([kind, label]) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setRequestKind(kind)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    kind === "withdrawal" ? "border-red-500/30 text-red-300 hover:bg-red-500/10" : "border-white/[0.1] text-zinc-200 hover:bg-white/[0.05]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {open && !open.editable && (
        <section className="rounded-2xl border border-sky-500/20 bg-[#181818] p-5">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="text-sm font-semibold text-white">Version {open.version} · with Rukolix for review</h2>
            <RightsBadge state="submitted" />
          </div>
          <Terms c={open} onError={setNotice} />
          <p className="mt-4 text-xs text-zinc-500">Rukolix checks the documents and approves the rights. You will get a notification.</p>
        </section>
      )}

      {showForm && (
        <section className="rounded-2xl border border-[#272727] bg-[#181818] p-5">
          <div className="mb-5 flex items-center gap-3">
            <h2 className="text-sm font-semibold text-white">{open ? `Rights · version ${open.version}` : "Add rights for this title"}</h2>
            {open && <RightsBadge state={open.status} />}
          </div>
          <ContractForm
            key={open ? `${open.id}-${open.status}-${open.documents.length}` : "new"}
            type={type}
            id={id}
            contract={open}
            titleExclusivity={title.distribution_type}
            onSaved={() => {
              setEditing(false);
              refresh();
            }}
            onCancel={() => setEditing(false)}
          />
        </section>
      )}

      {canStart && !editing && (
        <section className="rounded-2xl border border-dashed border-[#333] p-8 text-center">
          <ShieldCheck size={26} className="mx-auto mb-3 text-zinc-600" />
          <h2 className="text-sm font-semibold text-white">{versions.length ? "No approved rights right now" : "No rights on file yet"}</h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-zinc-500">
            Record who owns the title, where and how Rukolix may show it, and for how long, with the signed agreement. Rukolix reviews it before it applies.
          </p>
          <button type="button" onClick={() => setEditing(true)} className="mt-4 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-500">
            Add rights
          </button>
        </section>
      )}

      {requests.length > 0 && (
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Requests</h3>
          <ul className="divide-y divide-[#272727] rounded-xl border border-[#272727] bg-[#181818]">
            {requests.map((r) => (
              <li key={r.id} className="p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-zinc-200">{r.type_label}</span>
                  <span className="text-xs capitalize text-zinc-500">{r.status}</span>
                  <span className="ml-auto text-xs text-zinc-600">{fmtDate(r.created_at?.slice(0, 10))}</span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">{r.message}</p>
                {r.response && <p className="mt-1 text-xs text-zinc-300">Rukolix: {r.response}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {versions.length > 0 && (
        <section>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
            <History size={13} /> All versions
          </h3>
          <ul className="divide-y divide-[#272727] rounded-xl border border-[#272727] bg-[#181818]">
            {versions.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                <span className="font-medium text-zinc-200">v{v.version}</span>
                <RightsBadge state={v.status} />
                <span className="text-xs text-zinc-400">{windowText(v.starts_at, v.ends_at)}</span>
                <span className="text-xs text-zinc-500">{territoryText(v.territory_mode, v.territory_countries)}</span>
                {v.end_reason && <span className="text-xs text-zinc-500">· {v.end_reason}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
