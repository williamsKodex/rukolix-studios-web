"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Download, Search } from "lucide-react";
import { exportRightsCsv, getRightsMatrix, getRightsRequests } from "@/lib/api/studioRights";
import { TYPE_LABEL } from "@/Components/studio/library/status";
import { RIGHTS_STATE, RightsBadge, fmtDate, mediaText, territoryText } from "@/Components/studio/rights/shared";

const FILTERS = [
  ["", "All"],
  ["attention", "Needs attention"],
  ["none", "No rights on file"],
  ["submitted", "With Rukolix"],
  ["changes_requested", "Changes requested"],
  ["active", "Approved"],
  ["expiring", "Ending soon"],
  ["ended", "Ended"],
];

/**
 * Rights matrix: every title with its rights status, exclusivity, media
 * rights, territories, licence window and warnings, plus the partner's
 * renewal / amendment / withdrawal requests.
 */
export default function RightsPage() {
  return (
    <Suspense fallback={null}>
      <RightsMatrixPage />
    </Suspense>
  );
}

function RightsMatrixPage() {
  const searchParams = useSearchParams();
  const [view, setView] = useState("matrix");
  const [filters, setFilters] = useState(() => {
    const state = searchParams.get("state") || "";
    return { state: FILTERS.some(([v]) => v === state) ? state : "", type: "", q: "", page: 1 };
  });
  const [search, setSearch] = useState("");
  const key = JSON.stringify(filters);
  const [matrix, setMatrix] = useState({ key: null });
  const [requests, setRequests] = useState(null);
  const [exportError, setExportError] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => (f.q === search ? f : { ...f, q: search, page: 1 })), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    getRightsMatrix(JSON.parse(key))
      .then((res) => !cancelled && setMatrix({ key, ...res }))
      .catch((err) => !cancelled && setMatrix({ key, error: err.message || "Couldn't load your rights." }));
    return () => {
      cancelled = true;
    };
  }, [key]);

  useEffect(() => {
    if (view !== "requests" || requests) return;
    let cancelled = false;
    getRightsRequests()
      .then((res) => !cancelled && setRequests({ rows: res.data }))
      .catch((err) => !cancelled && setRequests({ error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [view, requests]);

  const loading = matrix.key !== key;
  const counts = matrix.counts || {};

  return (
    <div className="mx-auto max-w-7xl space-y-6 text-zinc-100">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <h1 className="text-xl font-bold">Rights & licensing</h1>
          <p className="text-xs text-zinc-500">Where, how and until when Rukolix may show each title. Rukolix approves every change.</p>
        </div>
        <div className="ml-auto flex gap-2">
          {[
            ["matrix", "Rights matrix"],
            ["requests", "Requests"],
          ].map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`rounded-full px-4 py-1.5 text-sm ${view === v ? "bg-white text-black" : "bg-[#272727] text-zinc-300 hover:bg-[#333]"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {view === "matrix" && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map(([value, label]) => (
              <button
                key={value || "all"}
                type="button"
                onClick={() => setFilters((f) => ({ ...f, state: value, page: 1 }))}
                className={`rounded-full border px-3 py-1 text-xs ${
                  filters.state === value ? "border-red-500/60 bg-red-500/10 text-red-200" : "border-[#272727] text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {label}
                {value && counts[value] ? <span className="ml-1.5 text-zinc-500">{counts[value]}</span> : null}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search titles"
                className="w-64 rounded-full border border-[#272727] bg-[#121212] py-1.5 pl-8 pr-3 text-sm outline-none focus:border-zinc-500"
              />
            </div>
            <select
              value={filters.type}
              onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value, page: 1 }))}
              className="rounded-full border border-[#272727] bg-[#121212] px-3 py-1.5 text-sm"
            >
              <option value="">All types</option>
              {Object.entries(TYPE_LABEL).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setExportError(null);
                exportRightsCsv().catch((e) => setExportError(e.message));
              }}
              className="ml-auto flex items-center gap-1.5 rounded-full border border-[#272727] px-3 py-1.5 text-xs text-zinc-300 hover:bg-[#1f1f1f]"
            >
              <Download size={13} /> Export CSV
            </button>
          </div>
          {exportError && <p className="text-xs text-red-400">{exportError}</p>}

          {loading ? (
            <div className="h-64 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />
          ) : matrix.error ? (
            <p className="text-sm text-red-400">{matrix.error}</p>
          ) : matrix.data.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#272727] py-16 text-center text-sm text-zinc-500">No titles match.</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#272727] bg-[#181818]">
              <table className="w-full min-w-[960px] text-sm">
                <thead>
                  <tr className="border-b border-[#272727] text-left text-xs text-zinc-500">
                    <th className="px-4 py-3 font-medium">Title</th>
                    <th className="px-4 py-3 font-medium">Rights</th>
                    <th className="px-4 py-3 font-medium">Exclusivity</th>
                    <th className="px-4 py-3 font-medium">Media</th>
                    <th className="px-4 py-3 font-medium">Territories</th>
                    <th className="px-4 py-3 font-medium">Window</th>
                    <th className="px-4 py-3 font-medium">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {matrix.data.map((r) => (
                    <tr key={`${r.type}-${r.id}`} className="border-b border-[#272727] align-top last:border-0">
                      <td className="px-4 py-3">
                        <Link href={`/studio/content/details?type=${r.type}&id=${r.id}&tab=rights`} className="font-medium text-zinc-200 hover:text-red-400">
                          {r.title}
                        </Link>
                        <p className="text-[11px] text-zinc-500">
                          {TYPE_LABEL[r.type]} · {r.title_status.replace("_", " ")}
                        </p>
                        {r.warnings.filter((w) => w.level !== "info").map((w) => (
                          <p key={w.code} className="mt-1 flex items-start gap-1 text-[11px] text-amber-300/90">
                            <AlertTriangle size={11} className="mt-0.5 shrink-0" /> {w.message}
                          </p>
                        ))}
                      </td>
                      <td className="px-4 py-3">
                        <RightsBadge state={r.rights_state} />
                        {r.version && <p className="mt-1 text-[11px] text-zinc-500">v{r.version}</p>}
                        {r.pending_request && <p className="mt-1 text-[11px] text-sky-300">{r.pending_request} requested</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-300">{r.exclusivity ? (r.exclusivity === "exclusive" ? "Exclusive" : "Non-exclusive") : "—"}</td>
                      <td className="px-4 py-3 text-xs text-zinc-300">{mediaText(r.media_rights)}</td>
                      <td className="px-4 py-3 text-xs text-zinc-300">{r.territory_mode ? territoryText(r.territory_mode, r.territory_countries) : "—"}</td>
                      <td className="px-4 py-3 text-xs text-zinc-300">
                        {r.starts_at ? `${fmtDate(r.starts_at)} → ${fmtDate(r.ends_at) || "no end"}` : "—"}
                        {r.days_left !== null && r.days_left >= 0 && <p className="text-[11px] text-zinc-500">{r.days_left} days left</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-300">{r.revenue_share_percent !== null ? `${r.revenue_share_percent}%` : r.rights_state === "active" ? "Standard" : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && matrix.meta && matrix.meta.last_page > 1 && (
            <div className="flex items-center justify-end gap-2 text-xs text-zinc-400">
              <button type="button" disabled={filters.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))} className="rounded-full border border-[#272727] px-3 py-1 disabled:opacity-40">
                Previous
              </button>
              Page {matrix.meta.page} of {matrix.meta.last_page}
              <button
                type="button"
                disabled={filters.page >= matrix.meta.last_page}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                className="rounded-full border border-[#272727] px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {view === "requests" &&
        (!requests ? (
          <div className="h-48 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />
        ) : requests.error ? (
          <p className="text-sm text-red-400">{requests.error}</p>
        ) : requests.rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#272727] py-16 text-center text-sm text-zinc-500">
            No requests yet. Ask for a renewal, amendment or withdrawal from a title&apos;s Rights tab.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#272727] bg-[#181818]">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#272727] text-left text-xs text-zinc-500">
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Request</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Sent</th>
                </tr>
              </thead>
              <tbody>
                {requests.rows.map((r) => (
                  <tr key={r.id} className="border-b border-[#272727] align-top last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/studio/content/details?type=${r.subject_type}&id=${r.subject_id}&tab=rights`} className="font-medium text-zinc-200 hover:text-red-400">
                        {r.title || "Title"}
                      </Link>
                      <p className="text-[11px] text-zinc-500">Rights v{r.version}</p>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {r.type_label}
                      <p className="mt-1 text-xs text-zinc-500">{r.message}</p>
                      {r.response && <p className="mt-1 text-xs text-zinc-300">Rukolix: {r.response}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize text-zinc-300">{r.status}</td>
                    <td className="px-4 py-3 text-xs text-zinc-400">{fmtDate(r.created_at?.slice(0, 10))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      <p className="text-[11px] text-zinc-600">
        States: {Object.values(RIGHTS_STATE).map((s) => s.label).join(" · ")}. Warnings are reminders to check something; Rukolix makes every rights decision.
      </p>
    </div>
  );
}
