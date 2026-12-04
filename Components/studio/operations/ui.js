"use client";

/* Small shared pieces for the Studios Phase 7 pages (team, support, documents, notifications, security). */

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-xs text-zinc-400">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-[#272727]" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${value === t.value ? "border-red-600 text-zinc-100" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Card({ children, className = "" }) {
  return <div className={`rounded-xl border border-[#272727] bg-[#181818] ${className}`}>{children}</div>;
}

export function ErrorBox({ children }) {
  if (!children) return null;
  return <div className="rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">{children}</div>;
}

export function Notice({ children }) {
  if (!children) return null;
  return <div className="rounded-xl border border-emerald-900/50 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-300">{children}</div>;
}

export function Empty({ children }) {
  return <div className="rounded-xl border border-dashed border-[#303030] px-4 py-10 text-center text-sm text-zinc-500">{children}</div>;
}

export function Button({ variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "bg-red-600 text-white hover:bg-red-700 disabled:bg-zinc-700 disabled:text-zinc-400",
    secondary: "bg-[#272727] text-zinc-200 hover:bg-[#383838] disabled:opacity-50",
    ghost: "text-zinc-400 hover:bg-[#272727] hover:text-zinc-200 disabled:opacity-50",
    danger: "text-red-400 hover:bg-red-950/40 disabled:opacity-50",
  };
  return <button className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed ${styles[variant]} ${className}`} {...props} />;
}

export const inputClass =
  "w-full rounded-lg border border-[#3f3f3f] bg-[#121212] px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none";

export function Field({ label, hint, children }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-zinc-400">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-zinc-500">{hint}</span>}
    </label>
  );
}

export function Badge({ tone = "zinc", children }) {
  const tones = {
    zinc: "bg-zinc-800 text-zinc-300",
    green: "bg-emerald-950/60 text-emerald-300",
    amber: "bg-amber-950/60 text-amber-300",
    red: "bg-red-950/60 text-red-300",
    blue: "bg-sky-950/60 text-sky-300",
  };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${tones[tone]}`}>{children}</span>;
}

export function Pager({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <div className="flex items-center justify-end gap-2 text-xs text-zinc-400">
      <Button variant="secondary" disabled={meta.current_page <= 1} onClick={() => onPage(meta.current_page - 1)}>
        Previous
      </Button>
      <span>
        Page {meta.current_page} of {meta.last_page}
      </span>
      <Button variant="secondary" disabled={meta.current_page >= meta.last_page} onClick={() => onPage(meta.current_page + 1)}>
        Next
      </Button>
    </div>
  );
}

export function formatDateTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function formatBytes(n) {
  if (!n && n !== 0) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function errorMessage(err, fallback) {
  return err?.message || fallback;
}
