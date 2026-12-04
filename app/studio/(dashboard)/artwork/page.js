"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Upload, History, Search, Loader2, ImageOff, RotateCcw } from "lucide-react";
import { getArtworkWorkspace, replaceArtwork, revertArtwork, getAssetHistory } from "@/lib/api/studioTools";
import { PageHeader, Card, ErrorBox, Notice, Empty, Button, Badge, inputClass, formatDateTime, errorMessage } from "@/Components/studio/operations/ui";
import { useAuth } from "@/context/AuthContext";

/*
 * Artwork workspace (Studios Phase 8, spec §21): posters and banners for the
 * whole catalogue, with size and ratio checks, replacement, and a version
 * history you can restore from.
 */

const TYPE_LABEL = { movie: "Film", series: "Series", reel: "Reel", episode: "Episode" };
const CHECK_TONE = { passed: "green", warning: "amber", failed: "red" };

function allErrors(err, fallback) {
  const fe = err?.fieldErrors;
  if (fe) return Object.values(fe).flat().join(" ");
  return errorMessage(err, fallback);
}

function titleOf(row) {
  return row.parent ? `${row.parent.title || "Series"} · ${row.parent.label} · ${row.title || "Untitled"}` : row.title || "Untitled";
}

function AssetTile({ row, asset, spec, canEdit, onChanged }) {
  const a = row[asset];
  const [state, setState] = useState({});
  const findings = a.check?.findings || [];

  const upload = async (file) => {
    if (!file) return;
    setState({ busy: true });
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await replaceArtwork(row.subject_type, row.subject_id, asset, fd);
      const warnings = res.data.warnings || [];
      setState({ notice: warnings.length ? `Replaced. Please check: ${warnings.map((w) => w.message || w).join(" ")}` : `${spec.label} replaced.` });
      onChanged();
    } catch (err) {
      setState({ error: allErrors(err, "Couldn't replace the image.") });
    }
  };

  return (
    <div className="space-y-2">
      <div className={`relative overflow-hidden rounded-lg border border-[#272727] bg-[#0f0f0f] ${asset === "poster" ? "aspect-[2/3] w-32" : "aspect-video w-56"}`}>
        {a.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.url} alt={`${spec.label} for ${row.title || "title"}`} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-zinc-600">
            <ImageOff size={18} />
            <span className="text-[10px]">No {spec.label.toLowerCase()}</span>
          </div>
        )}
        {state.busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <Loader2 size={18} className="animate-spin" />
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-zinc-300">{spec.label}</span>
        {a.check && <Badge tone={CHECK_TONE[a.check.status] || "zinc"}>{a.check.status}</Badge>}
        {a.check?.measured?.width && (
          <span className="text-[10px] text-zinc-500">
            {a.check.measured.width}×{a.check.measured.height}
          </span>
        )}
      </div>
      {findings.length > 0 && (
        <ul className="max-w-56 space-y-0.5 text-[11px] text-amber-300">
          {findings.map((f, i) => (
            <li key={i}>{f.message}</li>
          ))}
        </ul>
      )}
      {canEdit && (
        <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#272727] px-3 py-1 text-xs text-zinc-200 hover:bg-[#383838]">
          <Upload size={12} /> {a.url ? "Replace" : "Upload"}
          <input
            type="file"
            accept={spec.accept}
            className="hidden"
            disabled={state.busy}
            onChange={(e) => {
              upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      )}
      <ErrorBox>{state.error}</ErrorBox>
      <Notice>{state.notice}</Notice>
    </div>
  );
}

function HistoryPanel({ row, canEdit, onChanged }) {
  const [state, setState] = useState({ key: null });
  const [tick, setTick] = useState(0);
  const [msg, setMsg] = useState({});
  const key = `${row.subject_type}:${row.subject_id}:${tick}`;

  useEffect(() => {
    let live = true;
    getAssetHistory(row.subject_type, row.subject_id)
      .then((res) => live && setState({ key, items: res.data.filter((v) => v.asset === "poster" || v.asset === "banner") }))
      .catch((err) => live && setState({ key, error: errorMessage(err, "Couldn't load the history.") }));
    return () => {
      live = false;
    };
  }, [row.subject_type, row.subject_id, key]);

  const restore = async (v, previous) => {
    if (!window.confirm(`Put this ${v.asset} back on the title?`)) return;
    setMsg({ busy: true });
    try {
      await revertArtwork(row.subject_type, row.subject_id, v.asset, v.id, previous);
      setMsg({ notice: "Image restored." });
      setTick((t) => t + 1);
      onChanged();
    } catch (err) {
      setMsg({ error: allErrors(err, "Couldn't restore that image.") });
    }
  };

  if (state.key !== key && !state.items) return <Loader2 size={16} className="animate-spin text-zinc-500" />;
  if (state.error) return <ErrorBox>{state.error}</ErrorBox>;
  if (!state.items.length) return <p className="text-xs text-zinc-500">No artwork changes recorded yet. Changes made from now on appear here.</p>;

  return (
    <div className="space-y-2">
      <ErrorBox>{msg.error}</ErrorBox>
      <Notice>{msg.notice}</Notice>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {state.items.map((v) => (
          <div key={v.id} className="flex gap-3 rounded-lg border border-[#272727] bg-[#121212] p-2">
            {v.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={v.url} alt="" className="h-16 w-12 shrink-0 rounded object-cover" />
            ) : (
              <div className="h-16 w-12 shrink-0 rounded bg-[#0f0f0f]" />
            )}
            <div className="min-w-0 space-y-0.5 text-[11px]">
              <p className="text-zinc-300">
                {v.asset} {v.action}
              </p>
              <p className="text-zinc-500">{formatDateTime(v.created_at)}</p>
              <p className="truncate text-zinc-500">{v.actor_name || v.actor_type}</p>
              {canEdit && (
                <div className="flex gap-2 pt-1">
                  {v.url && (
                    <button type="button" disabled={msg.busy} onClick={() => restore(v, false)} className="flex items-center gap-1 text-red-400 hover:text-red-300">
                      <RotateCcw size={11} /> Use this
                    </button>
                  )}
                  {v.previous_url && (
                    <button type="button" disabled={msg.busy} onClick={() => restore(v, true)} className="text-zinc-400 hover:text-zinc-200">
                      Use the one before
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Row({ row, spec, canEdit, onChanged }) {
  const [showHistory, setShowHistory] = useState(false);
  return (
    <Card className="space-y-4 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={`/studio/content/details?type=${row.subject_type}&id=${row.subject_id}`} className="text-sm font-semibold hover:underline">
            {titleOf(row)}
          </Link>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <Badge>{TYPE_LABEL[row.subject_type] || row.subject_type}</Badge>
            {row.missing.length > 0 && <Badge tone="amber">Missing: {row.missing.join(", ")}</Badge>}
            {row.problems > 0 && <Badge tone="red">Needs attention</Badge>}
          </div>
        </div>
        <Button variant="ghost" className="flex items-center gap-1.5" onClick={() => setShowHistory((s) => !s)}>
          <History size={14} /> History
        </Button>
      </div>
      <div className="flex flex-wrap gap-6">
        {["poster", "banner"].map((asset) => (
          <AssetTile key={asset} row={row} asset={asset} spec={spec[asset]} canEdit={canEdit} onChanged={onChanged} />
        ))}
      </div>
      {showHistory && <HistoryPanel row={row} canEdit={canEdit} onChanged={onChanged} />}
    </Card>
  );
}

export default function ArtworkPage() {
  const { can } = useAuth();
  const canEdit = can("content.edit_metadata");
  const [filters, setFilters] = useState({ type: "", q: "", missing: false, problems: false });
  const [search, setSearch] = useState("");
  const [state, setState] = useState({ key: null });
  const [tick, setTick] = useState(0);
  const key = JSON.stringify(filters) + tick;
  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let live = true;
    getArtworkWorkspace(filters)
      .then((res) => live && setState({ key, data: res.data }))
      .catch((err) => live && setState({ key, error: errorMessage(err, "Couldn't load artwork.") }));
    return () => {
      live = false;
    };
  }, [filters, key]);

  const data = state.data;
  const accept = data ? data.spec.types.map((t) => `.${t}`).join(",") : "image/*";
  const spec = data
    ? {
        poster: { ...data.spec.poster, accept },
        banner: { ...data.spec.banner, accept },
      }
    : null;

  return (
    <div className="space-y-6 p-6">
      <PageHeader title="Artwork" subtitle="Posters and banners across your catalogue, with size checks and a history you can restore from." />

      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="p-4">
              <p className="text-xs text-zinc-500">Titles</p>
              <p className="text-2xl font-bold">{data.totals.titles}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-zinc-500">Missing artwork</p>
              <p className="text-2xl font-bold">{data.totals.missing}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-zinc-500">Failing or warning checks</p>
              <p className="text-2xl font-bold">{data.totals.problems}</p>
            </Card>
          </div>
          <p className="text-[11px] text-zinc-500">
            Poster: at least {data.spec.poster.min_width}×{data.spec.poster.min_height} ({data.spec.poster.ratio_label}). Banner: at least {data.spec.banner.min_width}×
            {data.spec.banner.min_height} ({data.spec.banner.ratio_label}). {data.spec.types.map((t) => t.toUpperCase()).join(", ")}, up to {Math.round(data.spec.max_kb / 1024)} MB.
          </p>
        </>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <form
          className="relative"
          onSubmit={(e) => {
            e.preventDefault();
            setFilters((f) => ({ ...f, q: search.trim() }));
          }}
        >
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input className={`${inputClass} w-64 pl-8`} placeholder="Search titles" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <select className={`${inputClass} w-40`} value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}>
          <option value="">All types</option>
          <option value="movie">Films</option>
          <option value="series">Series</option>
          <option value="episode">Episodes</option>
          <option value="reel">Reels</option>
        </select>
        <label className="flex items-center gap-1.5 text-xs text-zinc-400">
          <input type="checkbox" checked={filters.missing} onChange={(e) => setFilters((f) => ({ ...f, missing: e.target.checked }))} /> Missing artwork
        </label>
        <label className="flex items-center gap-1.5 text-xs text-zinc-400">
          <input type="checkbox" checked={filters.problems} onChange={(e) => setFilters((f) => ({ ...f, problems: e.target.checked }))} /> Needs attention
        </label>
      </div>

      <ErrorBox>{state.error}</ErrorBox>
      {!data && !state.error && <Loader2 size={18} className="animate-spin text-zinc-500" />}
      {data && data.rows.length === 0 && <Empty>No titles match these filters.</Empty>}
      <div className="space-y-3">
        {data?.rows.map((row) => (
          <Row key={`${row.subject_type}:${row.subject_id}`} row={row} spec={spec} canEdit={canEdit} onChanged={reload} />
        ))}
      </div>
    </div>
  );
}
