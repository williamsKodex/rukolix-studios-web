"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Ban, CheckCircle2, Link2, Loader2, PauseCircle, Upload, XCircle } from "lucide-react";
import { getUploadHistory } from "@/lib/api/studioLibrary";
import { TYPE_LABEL, formatDate } from "@/Components/studio/library/status";

const STATUS = {
  done: { label: "Done", icon: CheckCircle2, cls: "text-emerald-400" },
  ready: { label: "Done", icon: CheckCircle2, cls: "text-emerald-400" },
  pending: { label: "Processing", icon: Loader2, cls: "text-amber-300", spin: true },
  failed: { label: "Failed", icon: XCircle, cls: "text-red-400" },
  // Studios Phase 4: browser uploads recorded on the server
  uploading: { label: "Uploading", icon: Loader2, cls: "text-amber-300", spin: true },
  paused: { label: "Paused", icon: PauseCircle, cls: "text-amber-300" },
  interrupted: { label: "Interrupted", icon: PauseCircle, cls: "text-amber-300" },
  cancelled: { label: "Cancelled", icon: Ban, cls: "text-zinc-400" },
};

/**
 * Upload history across the catalogue: files added or replaced on titles
 * (from the title history) and imports from a link (tracked by the
 * upload service), plus browser uploads that failed, were cancelled or
 * were interrupted (Studios Phase 4). Uploads still running in this
 * browser are in the upload tray.
 */
export default function UploadHistoryPage() {
  const [state, setState] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getUploadHistory()
      .then((res) => !cancelled && setState({ rows: res.data }))
      .catch((err) => !cancelled && setState({ error: err.message || "Couldn't load the upload history." }));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6 text-zinc-100">
      <div className="flex items-center gap-3">
        <Link href="/studio/content" className="rounded-full p-2 text-zinc-400 hover:bg-[#272727]" aria-label="Back to content">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-bold">Upload history</h1>
          <p className="text-xs text-zinc-500">Files added or replaced on your titles, and imports from a link. Uploads in progress are in the upload tray.</p>
        </div>
      </div>

      {!state ? (
        <div className="animate-pulse space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-xl border border-[#272727] bg-[#181818]" />
          ))}
        </div>
      ) : state.error ? (
        <p className="text-sm text-red-400">{state.error}</p>
      ) : state.rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#272727] py-16 text-center text-sm text-zinc-500">No uploads recorded yet.</div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#272727] bg-[#181818]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#272727] text-left text-xs text-zinc-500">
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">What</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">When</th>
              </tr>
            </thead>
            <tbody>
              {state.rows.map((r, i) => {
                const s = STATUS[r.status] || STATUS.done;
                const Icon = s.icon;
                return (
                  <tr key={i} className="border-b border-[#272727] last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/studio/content/details?type=${r.type}&id=${r.id}&tab=history`} className="font-medium text-zinc-200 hover:text-red-400">
                        {r.title}
                      </Link>
                      <p className="text-[11px] text-zinc-500">{TYPE_LABEL[r.type]}</p>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      <span className="flex items-center gap-2">
                        {r.kind === "url_import" ? <Link2 size={13} className="text-zinc-500" /> : <Upload size={13} className="text-zinc-500" />}
                        {r.summary}
                      </span>
                      {r.message && (
                        <p className={`mt-1 text-xs ${r.resumable ? "text-amber-300/90" : "text-red-300/80"}`}>{r.message}</p>
                      )}
                      {r.kind === "browser_upload" && r.progress > 0 && r.status !== "done" && (
                        <p className="mt-0.5 text-[11px] text-zinc-500">Reached {r.progress}%</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1.5 text-xs font-medium ${s.cls}`}>
                        <Icon size={13} className={s.spin ? "animate-spin" : ""} /> {s.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-400">{formatDate(r.at, true)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
