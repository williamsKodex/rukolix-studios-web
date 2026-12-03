"use client";

import { useRef } from "react";
import { Check, FileText, LoaderCircle, Upload, X } from "lucide-react";

export const RED = "#E50914";
export const GOLD = "#E8B33D";

export const inputCls =
  "w-full rounded-xl bg-[#0B0B14] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-[#E8B33D]/60 disabled:opacity-50";

export function Field({ label, hint, error, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-xs font-medium text-zinc-400">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <span className="mt-1 block text-[11px] text-red-400">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-[11px] text-zinc-600">{hint}</span>
      ) : null}
    </label>
  );
}

/** First message per field from an ApiError's fieldErrors. */
export function firstErrors(err) {
  const out = {};
  Object.entries(err?.fieldErrors || {}).forEach(([k, v]) => {
    const key = k.replace(/\.\d+$/, "");
    if (!out[key]) out[key] = Array.isArray(v) ? v[0] : String(v);
  });
  return out;
}

export function Card({ children, className = "" }) {
  return (
    <div className={`rounded-2xl border border-white/[0.06] bg-[#111112] p-5 md:p-6 ${className}`}>{children}</div>
  );
}

export function PrimaryButton({ children, busy, className = "", ...props }) {
  return (
    <button
      type="button"
      {...props}
      disabled={busy || props.disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#f6121e] disabled:opacity-50 ${className}`}
    >
      {busy && <LoaderCircle size={15} className="animate-spin" />}
      {children}
    </button>
  );
}

export function GhostButton({ children, className = "", ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-white/10 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-white/25 hover:text-white disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

const STATUS = {
  not_started: ["Not started", "bg-zinc-800 text-zinc-400"],
  draft: ["Draft", "bg-zinc-800 text-zinc-300"],
  pending: ["Pending", "bg-sky-500/15 text-sky-300"],
  in_review: ["In review", "bg-sky-500/15 text-sky-300"],
  verified: ["Verified", "bg-emerald-500/15 text-emerald-300"],
  rejected: ["Rejected", "bg-red-500/15 text-red-300"],
  action_required: ["Action required", "bg-amber-500/15 text-amber-300"],
};

export function StatusBadge({ status }) {
  const [label, cls] = STATUS[status] || STATUS.not_started;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>{label}</span>
  );
}

export function statusLabel(status) {
  return (STATUS[status] || STATUS.not_started)[0];
}

/** Toggle chips; `max` limits how many can be picked. */
export function Chips({ options, value = [], onChange, max }) {
  const toggle = (key) => {
    if (value.includes(key)) onChange(value.filter((v) => v !== key));
    else if (!max || value.length < max) onChange([...value, key]);
  };
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(options).map(([key, label]) => {
        const on = value.includes(key);
        const full = !on && max && value.length >= max;
        return (
          <button
            type="button"
            key={key}
            onClick={() => toggle(key)}
            disabled={full}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              on
                ? "border-[#E8B33D]/70 bg-[#E8B33D]/15 text-[#f3cf7a]"
                : "border-white/[0.08] text-zinc-400 hover:border-white/20 hover:text-zinc-200 disabled:opacity-40"
            }`}
          >
            {on && <Check size={11} className="mr-1 inline -mt-0.5" />}
            {label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * A document slot: shows what's on file (from the server), a newly picked
 * file, and lets the partner pick or replace it.
 */
export function FileSlot({ label, spec, existing, file, onPick, error, optional, disabled }) {
  const ref = useRef(null);
  const accept = spec?.accept ? spec.accept.split(",").map((e) => `.${e}`).join(",") : undefined;
  const has = file || existing;

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-400">
          {label} {optional && <span className="text-zinc-600">(optional)</span>}
        </span>
        {spec && <span className="text-[10px] text-zinc-600">{spec.accept.toUpperCase().replaceAll(",", ", ")} · max {spec.max_mb} MB</span>}
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={() => ref.current?.click()}
        className={`mt-1.5 flex w-full items-center gap-3 rounded-xl border border-dashed px-3.5 py-3 text-left transition ${
          error ? "border-red-500/50" : has ? "border-emerald-500/30 bg-emerald-500/[0.04]" : "border-white/10 hover:border-white/25"
        } disabled:opacity-50`}
      >
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${has ? "bg-emerald-500/15 text-emerald-300" : "bg-white/[0.04] text-zinc-500"}`}>
          {has ? <FileText size={16} /> : <Upload size={16} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-zinc-200">
            {file ? file.name : existing ? existing.name : "Choose a file"}
          </span>
          <span className="block text-[11px] text-zinc-500">
            {file ? "Ready to upload" : existing ? "On file · click to replace" : "Click to browse"}
          </span>
        </span>
        {file && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onPick(null);
            }}
            className="text-zinc-500 hover:text-white"
          >
            <X size={15} />
          </span>
        )}
      </button>
      <input
        ref={ref}
        type="file"
        className="hidden"
        accept={accept}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && spec?.max_mb && f.size > spec.max_mb * 1024 * 1024) {
            onPick(null, `That file is larger than ${spec.max_mb} MB.`);
          } else if (f) {
            onPick(f);
          }
          e.target.value = "";
        }}
      />
      {error && <span className="mt-1 block text-[11px] text-red-400">{error}</span>}
    </div>
  );
}

/** Banner shown on a stage that was sent back by the review team. */
export function ReviewNote({ stage }) {
  if (!stage?.rejection_reason) return null;
  return (
    <div className="rounded-xl border border-red-500/30 bg-red-500/[0.07] px-4 py-3 text-sm">
      <p className="font-semibold text-red-200">
        {stage.status === "action_required" ? "Our team needs more information" : "Our team couldn't approve this yet"}
      </p>
      <p className="mt-1 text-red-100/80">{stage.rejection_reason}</p>
      <p className="mt-1.5 text-[11px] text-red-200/60">Fix it below and resubmit — everything you sent before is kept.</p>
    </div>
  );
}

/** Notice for stages that are submitted / verified (read-only). */
export function LockedNote({ stage }) {
  if (!stage || stage.editable) return null;
  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-zinc-300">
      <StatusBadge status={stage.status} />{" "}
      {stage.status === "verified"
        ? "This step is verified."
        : "Submitted — our team will review it. You'll get a Studio notification when they do."}
    </div>
  );
}

const fmtBytes = (n) =>
  n >= 1024 ** 3 ? `${(n / 1024 ** 3).toFixed(1)} GB` : n >= 1024 ** 2 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;

/**
 * Upload progress for a save that sends files.
 * progress: { loaded, total, percent } | null. At 100% the server is still
 * storing the files, so it says "Processing…" until the response arrives.
 */
export function UploadProgress({ progress, label = "Uploading", onCancel }) {
  if (!progress) return null;
  const done = progress.percent >= 100;
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0B0B14] px-4 py-3" role="status" aria-live="polite">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="flex items-center gap-2 text-zinc-300">
          <LoaderCircle size={13} className="animate-spin text-[#E8B33D]" />
          {done ? "Processing your files…" : `${label} · ${fmtBytes(progress.loaded)} of ${fmtBytes(progress.total)}`}
        </span>
        <span className="flex items-center gap-3">
          <span className="tabular-nums font-semibold text-white">{progress.percent}%</span>
          {onCancel && !done && (
            <button type="button" onClick={onCancel} className="text-zinc-500 hover:text-white">
              Cancel
            </button>
          )}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full bg-gradient-to-r from-[#E50914] to-[#E8B33D] transition-[width] duration-200 ${done ? "animate-pulse" : ""}`}
          style={{ width: `${progress.percent}%` }}
        />
      </div>
    </div>
  );
}
