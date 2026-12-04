"use client";

import { useState } from "react";
import { UploadCloud, ChevronDown, ChevronUp, X, RotateCcw, AlertCircle, CheckCircle2, Loader2, Link as LinkIcon } from "lucide-react";
import { useUploadManager } from "@/context/UploadManagerContext";

const FIELD_LABEL = { video: "Video", trailer: "Trailer" };

function formatBytes(bytes) {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  if (mb < 1024) return `${mb.toFixed(0)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}

/**
 * Floating tray, mounted once in the studio dashboard layout (outside
 * UploadModal) so it's visible on every studio page regardless of
 * whether the upload modal is open, closed, or was never reopened.
 * This is the thing that makes background upload actually *feel*
 * backgrounded -- otherwise a closed modal just makes the transfer
 * invisible, which isn't much better than losing it.
 */
export default function UploadTray() {
  const { jobs, cancelUpload, dismissJob, retryUpload } = useUploadManager();
  const [collapsed, setCollapsed] = useState(false);

  if (jobs.length === 0) return null;

  const activeCount = jobs.filter((j) => j.status === "uploading" || j.status === "processing").length;

  return (
    <div className="fixed bottom-4 right-4 z-[70] w-80 rounded-lg border border-zinc-800 bg-[#181818] shadow-2xl overflow-hidden">
      <button
        onClick={() => setCollapsed((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-[#202020] hover:bg-[#252525] transition-colors"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-white">
          <UploadCloud size={16} />
          {activeCount > 0
            ? `Uploading ${activeCount} item${activeCount > 1 ? "s" : ""}`
            : "Uploads"}
        </span>
        {collapsed ? <ChevronUp size={16} className="text-zinc-400" /> : <ChevronDown size={16} className="text-zinc-400" />}
      </button>

      {!collapsed && (
        <div className="max-h-80 overflow-y-auto divide-y divide-zinc-800">
          {jobs.map((job) => (
            <div key={job.id} className="px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm text-white truncate" title={job.title}>
                    {job.title}
                  </p>
                  <p className="text-xs text-zinc-500 flex items-center gap-1">
                    {job.mode === "url" && <LinkIcon size={11} />}
                    {FIELD_LABEL[job.field] || job.field}
                    {job.mode !== "url" && job.fileSize ? ` · ${formatBytes(job.fileSize)}` : ""}
                  </p>
                </div>

                {job.status === "uploading" && job.mode !== "url" && (
                  <button
                    onClick={() => cancelUpload(job.id)}
                    title="Cancel upload"
                    className="shrink-0 text-zinc-500 hover:text-white"
                  >
                    <X size={16} />
                  </button>
                )}
                {(job.status === "done" || job.status === "error" || job.status === "canceled" || job.status === "processing") && (
                  <button
                    onClick={() => dismissJob(job.id)}
                    title="Dismiss"
                    className="shrink-0 text-zinc-500 hover:text-white"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {job.status === "uploading" && job.mode === "url" && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-400">
                  <Loader2 size={13} className="animate-spin" /> Starting fetch…
                </p>
              )}

              {job.status === "uploading" && job.mode !== "url" && (
                <>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-red-600 transition-all duration-300"
                      style={{ width: `${job.percent}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{job.percent}%</p>
                  {job.note && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-500">
                      <Loader2 size={11} className="animate-spin shrink-0" />
                      <span className="truncate">{job.note}</span>
                    </p>
                  )}
                </>
              )}

              {job.duplicates?.length > 0 && job.status !== "canceled" && (
                <p className="mt-1.5 flex items-start gap-1.5 text-xs text-amber-500">
                  <AlertCircle size={13} className="shrink-0 mt-px" />
                  <span>
                    This file was already uploaded as the {job.duplicates[0].field} of “{job.duplicates[0].title}”
                    {job.duplicates.length > 1 ? ` and ${job.duplicates.length - 1} other title(s)` : ""}. Check it’s the right file.
                  </span>
                </p>
              )}

              {job.status === "processing" && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-500">
                  <Loader2 size={13} className="animate-spin" /> Processing on the server — this
                  can continue after you close this window.
                </p>
              )}

              {job.status === "done" && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-500">
                  <CheckCircle2 size={13} /> Uploaded
                </p>
              )}

              {job.status === "canceled" && (
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <p className="text-xs text-zinc-500">Canceled</p>
                  <button
                    onClick={() => retryUpload(job.id)}
                    title="Retry"
                    className="shrink-0 flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
                  >
                    <RotateCcw size={13} /> Retry
                  </button>
                </div>
              )}

              {job.status === "error" && (
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs text-red-500 truncate" title={job.error}>
                    <AlertCircle size={13} className="shrink-0" /> {job.error || "Upload failed"}
                  </p>
                  <button
                    onClick={() => retryUpload(job.id)}
                    title="Retry"
                    className="shrink-0 flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
                  >
                    <RotateCcw size={13} /> Retry
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
