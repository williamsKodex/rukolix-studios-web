"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  History,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  Search,
  Send,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import UploadModal from "@/Components/studio/UploadModal";
import { deleteMovie } from "@/lib/api/distributorContent";
import { deleteSeries } from "@/lib/api/distributorSeries";
import { deleteReel } from "@/lib/api/distributorReels";
import { bulkAction, exportLibraryCsv, getLibrary, getLibraryOptions } from "@/lib/api/studioLibrary";
import { ApiError } from "@/lib/api/client";
import { CompletenessBar, StatusBadge, TYPE_LABEL, formatDate } from "@/Components/studio/library/status";

const DELETE = { movie: deleteMovie, series: deleteSeries, reel: deleteReel };

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "draft", label: "Drafts" },
  { value: "changes_requested", label: "Changes requested" },
  { value: "rejected", label: "Not approved" },
  { value: "pending_review", label: "In review" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Live" },
  { value: "archived", label: "Archived" },
];

const SORTS = [
  { value: "updated_at:desc", label: "Recently updated" },
  { value: "created_at:desc", label: "Newest first" },
  { value: "created_at:asc", label: "Oldest first" },
  { value: "title:asc", label: "Title A–Z" },
  { value: "title:desc", label: "Title Z–A" },
  { value: "views:desc", label: "Most viewed" },
  { value: "release_year:desc", label: "Release year" },
];

const DEFAULT_FILTERS = { status: "", type: "", readiness: "", language: "", sort: "updated_at:desc" };
const VIEWS_KEY = "studio.library.savedViews";
const LAYOUT_KEY = "studio.library.layout";
const PER_PAGE = 24;

const BULK_LABEL = { submit: "Submit for review", unpublish: "Move to draft", archive: "Archive", restore: "Restore" };

export default function ContentPage() {
  return (
    <Suspense fallback={null}>
      <ContentLibrary />
    </Suspense>
  );
}

function readStored(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function ContentLibrary() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Dashboard cards link here with ?status=… or ?readiness=….
  const [filters, setFilters] = useState(() => {
    const status = searchParams.get("status");
    const readiness = searchParams.get("readiness");
    return {
      ...DEFAULT_FILTERS,
      status: STATUS_TABS.some((t) => t.value === status) ? status : "",
      readiness: ["ready", "incomplete"].includes(readiness) ? readiness : "",
    };
  });
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [layout, setLayout] = useState(() => readStored(LAYOUT_KEY, "table"));
  const [savedViews, setSavedViews] = useState(() => readStored(VIEWS_KEY, []));
  const [options, setOptions] = useState(null);

  const [result, setResult] = useState(null); // { key, data, meta, counts }
  const [loadError, setLoadError] = useState(null);
  const [selected, setSelected] = useState({}); // "type:id" -> item
  const [busy, setBusy] = useState(null);
  const [notice, setNotice] = useState(null); // { tone, text, details? }
  const [showUpload, setShowUpload] = useState(false);

  // The header's "Create" button navigates here with ?upload=1, which opens
  // the upload modal; the parameter is cleared when the modal closes.
  const wantsUpload = searchParams.get("upload") === "1";
  const uploadOpen = showUpload || wantsUpload;
  const closeUpload = () => {
    setShowUpload(false);
    if (wantsUpload) router.replace("/studio/content");
  };

  // Debounce the search box.
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    getLibraryOptions()
      .then(setOptions)
      .catch(() => {});
  }, []);

  const params = useMemo(() => {
    const [sort, dir] = filters.sort.split(":");
    return {
      q,
      status: filters.status,
      type: filters.type,
      readiness: filters.readiness,
      language: filters.language,
      sort,
      dir,
      page,
      per_page: PER_PAGE,
    };
  }, [filters, q, page]);
  const key = JSON.stringify(params) + reload;

  useEffect(() => {
    let cancelled = false;
    getLibrary(params)
      .then((res) => {
        if (cancelled) return;
        setResult({ key, ...res });
        setLoadError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof ApiError ? err.message : "Couldn't load your content.");
        setResult((r) => (r ? { ...r, key } : { key, data: [], meta: null, counts: null }));
      });
    return () => {
      cancelled = true;
    };
  }, [params, key]);

  const loading = !result || result.key !== key;
  const items = result?.data || [];
  const meta = result?.meta;
  const counts = result?.counts;
  const selectedList = Object.values(selected);
  const allOnPageSelected = items.length > 0 && items.every((i) => selected[`${i.type}:${i.id}`]);
  const filtersActive = q || filters.type || filters.readiness || filters.language;

  const update = (patch) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
    setSelected({});
  };

  const refresh = () => setReload((n) => n + 1);

  const toggle = (item) =>
    setSelected((s) => {
      const k = `${item.type}:${item.id}`;
      const next = { ...s };
      if (next[k]) delete next[k];
      else next[k] = item;
      return next;
    });

  const togglePage = () =>
    setSelected((s) => {
      const next = { ...s };
      items.forEach((i) => {
        const k = `${i.type}:${i.id}`;
        if (allOnPageSelected) delete next[k];
        else next[k] = i;
      });
      return next;
    });

  async function runBulk(action, list = selectedList) {
    if (!list.length) return;
    if (action === "archive" && !confirm(`Archive ${list.length} title${list.length > 1 ? "s" : ""}? You can restore them any time.`)) return;
    setBusy(action);
    setNotice(null);
    try {
      const res = await bulkAction(action, list.map(({ type, id }) => ({ type, id })));
      const failures = res.results.filter((r) => !r.ok);
      const names = Object.fromEntries(list.map((i) => [`${i.type}:${i.id}`, i.title || "Untitled"]));
      setNotice({
        tone: failures.length ? (res.done ? "warn" : "error") : "ok",
        text: `${BULK_LABEL[action]}: ${res.done} done${failures.length ? `, ${failures.length} not changed` : ""}.`,
        details: failures.map((f) => `${names[`${f.type}:${f.id}`] || "Title"}: ${f.error}`),
      });
      setSelected({});
      refresh();
    } catch (err) {
      setNotice({
        tone: "error",
        text: err?.data?.code === "verification_required" ? "Your partner verification must be approved before you can submit titles." : err.message,
        link: err?.data?.code === "verification_required" ? "/studio/onboarding" : null,
      });
    } finally {
      setBusy(null);
    }
  }

  async function remove(item) {
    if (!confirm(`Delete "${item.title || "this title"}" and its files? This can't be undone.`)) return;
    setBusy(`delete:${item.type}:${item.id}`);
    try {
      await DELETE[item.type](item.id);
      setNotice({ tone: "ok", text: `"${item.title || "Title"}" deleted.` });
      refresh();
    } catch (err) {
      setNotice({ tone: "error", text: err instanceof ApiError ? err.message : "Delete failed." });
    } finally {
      setBusy(null);
    }
  }

  async function exportCsv() {
    setBusy("export");
    try {
      const { page: _p, per_page: _pp, ...rest } = params;
      await exportLibraryCsv(rest);
    } catch (err) {
      setNotice({ tone: "error", text: err.message });
    } finally {
      setBusy(null);
    }
  }

  const saveView = () => {
    const name = prompt("Name this view", "My view");
    if (!name) return;
    const next = [...savedViews.filter((v) => v.name !== name), { name, filters, q: search.trim() }].slice(-12);
    setSavedViews(next);
    window.localStorage.setItem(VIEWS_KEY, JSON.stringify(next));
  };
  const applyView = (v) => {
    setFilters({ ...DEFAULT_FILTERS, ...v.filters });
    setSearch(v.q || "");
    setQ(v.q || "");
    setPage(1);
    setSelected({});
  };
  const deleteView = (name) => {
    const next = savedViews.filter((v) => v.name !== name);
    setSavedViews(next);
    window.localStorage.setItem(VIEWS_KEY, JSON.stringify(next));
  };
  const switchLayout = (l) => {
    setLayout(l);
    window.localStorage.setItem(LAYOUT_KEY, JSON.stringify(l));
  };

  const statusCount = (s) => (s ? counts?.by_status?.[s] : counts?.all);
  const canBulk = (action) =>
    selectedList.some((i) =>
      action === "submit"
        ? ["draft", "rejected", "changes_requested"].includes(i.status)
        : action === "unpublish"
          ? ["pending_review", "scheduled", "published"].includes(i.status)
          : action === "archive"
            ? ["draft", "rejected", "changes_requested"].includes(i.status)
            : i.status === "archived",
    );

  return (
    <div className="mx-auto max-w-[1600px] space-y-5 text-zinc-100">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Content</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Your catalogue of movies, series and dramas{counts ? ` · ${counts.all} title${counts.all === 1 ? "" : "s"}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/studio/content/uploads"
            className="flex items-center gap-2 rounded-full border border-[#303030] px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500"
          >
            <History size={14} />
            Upload history
          </Link>
          <button
            onClick={exportCsv}
            disabled={busy === "export"}
            className="flex items-center gap-2 rounded-full border border-[#303030] px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500 disabled:opacity-50"
          >
            {busy === "export" ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            Export CSV
          </button>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500"
          >
            <Plus size={16} />
            Upload
          </button>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-[#272727]">
        {STATUS_TABS.map((t) => {
          const n = statusCount(t.value);
          const on = filters.status === t.value;
          return (
            <button
              key={t.value || "all"}
              onClick={() => update({ status: t.value })}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                on ? "border-red-600 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {t.label}
              {n > 0 && (
                <span className={`rounded-full px-1.5 text-[10px] tabular-nums ${on ? "bg-red-600/20 text-red-300" : "bg-[#272727] text-zinc-400"}`}>{n}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, alternative title, company or ID"
            aria-label="Search your catalogue"
            className="w-full rounded-full border border-[#303030] bg-[#121212] py-2 pl-9 pr-8 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
          />
          {search && (
            <button onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
              <X size={14} />
            </button>
          )}
        </div>
        <Select label="Type" value={filters.type} onChange={(v) => update({ type: v })} options={[["", "All types"], ["movie", "Movies"], ["series", "Series"], ["reel", "Dramas"]]} />
        <Select
          label="Readiness"
          value={filters.readiness}
          onChange={(v) => update({ readiness: v })}
          options={[["", "Any readiness"], ["incomplete", "Missing details"], ["ready", "Ready for review"]]}
        />
        <Select
          label="Language"
          value={filters.language}
          onChange={(v) => update({ language: v })}
          options={[["", "Any language"], ...(options?.languages || []).map((l) => [l.value, l.label])]}
        />
        <Select label="Sort" value={filters.sort} onChange={(v) => update({ sort: v })} options={SORTS.map((s) => [s.value, s.label])} />
        <SavedViews views={savedViews} onSave={saveView} onApply={applyView} onDelete={deleteView} />
        <div className="flex rounded-full border border-[#303030] p-0.5">
          {[
            ["table", List, "Table view"],
            ["grid", LayoutGrid, "Grid view"],
          ].map(([l, Icon, label]) => (
            <button
              key={l}
              onClick={() => switchLayout(l)}
              aria-label={label}
              title={label}
              className={`rounded-full p-1.5 ${layout === l ? "bg-[#272727] text-white" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              <Icon size={14} />
            </button>
          ))}
        </div>
      </div>

      {/* Bulk bar */}
      {selectedList.length > 0 && (
        <div className="sticky top-2 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-[#3a3a3a] bg-[#1c1c1c]/95 px-4 py-2.5 shadow-lg backdrop-blur">
          <span className="mr-2 text-sm font-medium">{selectedList.length} selected</span>
          {[
            ["submit", Send],
            ["unpublish", Undo2],
            ["archive", Archive],
            ["restore", ArchiveRestore],
          ].map(([action, Icon]) => (
            <button
              key={action}
              onClick={() => runBulk(action)}
              disabled={!!busy || !canBulk(action)}
              className="flex items-center gap-1.5 rounded-full border border-[#3a3a3a] px-3 py-1.5 text-xs text-zinc-200 hover:border-zinc-500 disabled:opacity-35"
            >
              {busy === action ? <Loader2 size={13} className="animate-spin" /> : <Icon size={13} />}
              {BULK_LABEL[action]}
            </button>
          ))}
          <button onClick={() => setSelected({})} className="ml-auto text-xs text-zinc-400 hover:text-white">
            Clear selection
          </button>
        </div>
      )}

      {notice && <Notice notice={notice} onClose={() => setNotice(null)} />}
      {loadError && <Notice notice={{ tone: "error", text: loadError }} onClose={() => setLoadError(null)} />}

      {/* Results */}
      {loading && !items.length ? (
        <div className="animate-pulse space-y-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 rounded-xl border border-[#272727] bg-[#181818]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        counts?.all === 0 && !filters.status && !filtersActive ? (
          <EmptyState onUpload={() => setShowUpload(true)} />
        ) : (
          <div className="rounded-xl border border-dashed border-[#272727] py-16 text-center">
            <p className="text-sm text-zinc-300">No titles match these filters.</p>
            <button
              onClick={() => {
                setFilters(DEFAULT_FILTERS);
                setSearch("");
              }}
              className="mt-3 text-xs font-medium text-red-400 hover:text-red-300"
            >
              Clear filters
            </button>
          </div>
        )
      ) : (
        <div className={loading ? "pointer-events-none opacity-60 transition-opacity" : "transition-opacity"}>
          {layout === "grid" ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {items.map((item) => (
                <Card key={`${item.type}:${item.id}`} item={item} checked={!!selected[`${item.type}:${item.id}`]} onToggle={() => toggle(item)} />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#272727] bg-[#181818]">
              <table className="w-full min-w-[900px] text-sm">
                <thead>
                  <tr className="border-b border-[#272727] text-left text-xs text-zinc-500">
                    <th className="w-10 px-4 py-3">
                      <input type="checkbox" checked={allOnPageSelected} onChange={togglePage} aria-label="Select all on this page" className="accent-red-600" />
                    </th>
                    <th className="px-2 py-3 font-medium">Title</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Details complete</th>
                    <th className="px-4 py-3 font-medium">Views</th>
                    <th className="px-4 py-3 font-medium">Updated</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <Row
                      key={`${item.type}:${item.id}`}
                      item={item}
                      checked={!!selected[`${item.type}:${item.id}`]}
                      onToggle={() => toggle(item)}
                      busy={!!busy}
                      onAction={(action) => runBulk(action, [item])}
                      onDelete={() => remove(item)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {meta && meta.last_page > 1 && (
            <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
              <span>
                {(meta.page - 1) * meta.per_page + 1}–{Math.min(meta.page * meta.per_page, meta.total)} of {meta.total}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={meta.page <= 1}
                  className="flex items-center gap-1 rounded-full border border-[#303030] px-3 py-1.5 hover:border-zinc-500 disabled:opacity-40"
                >
                  <ChevronLeft size={13} /> Previous
                </button>
                <span>
                  Page {meta.page} of {meta.last_page}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                  disabled={meta.page >= meta.last_page}
                  className="flex items-center gap-1 rounded-full border border-[#303030] px-3 py-1.5 hover:border-zinc-500 disabled:opacity-40"
                >
                  Next <ChevronRight size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {uploadOpen && <UploadModal onClose={closeUpload} onCreated={refresh} />}
    </div>
  );
}

function detailsHref(item) {
  return `/studio/content/details?type=${item.type}&id=${item.id}`;
}

function Row({ item, checked, onToggle, busy, onAction, onDelete }) {
  const canSubmit = ["draft", "rejected", "changes_requested"].includes(item.status);
  const isLive = ["pending_review", "scheduled", "published"].includes(item.status);
  const missing = item.completeness?.missing_required || [];

  return (
    <tr className={`border-b border-[#272727] last:border-0 ${checked ? "bg-red-950/10" : "hover:bg-[#1f1f1f]"}`}>
      <td className="px-4 py-3">
        <input type="checkbox" checked={checked} onChange={onToggle} aria-label={`Select ${item.title || "title"}`} className="accent-red-600" />
      </td>
      <td className="px-2 py-3">
        <Link href={detailsHref(item)} className="group flex items-center gap-3">
          <div
            className="h-14 w-10 flex-shrink-0 rounded bg-[#272727] bg-cover bg-center"
            style={item.poster_url ? { backgroundImage: `url(${item.poster_url})` } : undefined}
          />
          <div className="min-w-0">
            <p className="line-clamp-1 font-medium text-zinc-200 transition-colors group-hover:text-red-400">{item.title || "Untitled"}</p>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              {TYPE_LABEL[item.type]}
              {item.release_year ? ` · ${item.release_year}` : ""}
              {item.distribution_type ? ` · ${item.distribution_type === "exclusive" ? "Exclusive" : "Non-exclusive"}` : ""}
              {` · #${item.id}`}
            </p>
          </div>
        </Link>
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={item.status} title={item.status_note || undefined} />
        {item.status_note && <p className="mt-1 line-clamp-1 max-w-[220px] text-[11px] text-orange-200/70">{item.status_note}</p>}
        {item.licence_expiring && <p className="mt-1 text-[11px] text-amber-300">Licence ends {formatDate(item.available_until)}</p>}
      </td>
      <td className="px-4 py-3">
        <CompletenessBar completeness={item.completeness} compact />
        {missing.length > 0 && (
          <p className="mt-1 line-clamp-1 max-w-[200px] text-[11px] text-zinc-500" title={missing.map((m) => m.label).join(", ")}>
            Missing: {missing.map((m) => m.label).join(", ")}
          </p>
        )}
      </td>
      <td className="px-4 py-3 tabular-nums text-zinc-400">{(item.views ?? 0).toLocaleString()}</td>
      <td className="px-4 py-3 text-xs text-zinc-400">{formatDate(item.updated_at)}</td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          {canSubmit && <IconButton onClick={() => onAction("submit")} disabled={busy} icon={Send} label="Submit for review" />}
          {isLive && <IconButton onClick={() => onAction("unpublish")} disabled={busy} icon={Undo2} label="Move back to draft" />}
          {canSubmit && <IconButton onClick={() => onAction("archive")} disabled={busy} icon={Archive} label="Archive" />}
          {item.status === "archived" && <IconButton onClick={() => onAction("restore")} disabled={busy} icon={ArchiveRestore} label="Restore to draft" />}
          <IconButton onClick={onDelete} disabled={busy} icon={Trash2} label="Delete" danger />
        </div>
      </td>
    </tr>
  );
}

function Card({ item, checked, onToggle }) {
  return (
    <div className={`group relative overflow-hidden rounded-xl border bg-[#181818] ${checked ? "border-red-600/60" : "border-[#272727] hover:border-[#3a3a3a]"}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        aria-label={`Select ${item.title || "title"}`}
        className="absolute left-2 top-2 z-10 h-4 w-4 accent-red-600"
      />
      <Link href={detailsHref(item)}>
        <div
          className="aspect-[2/3] w-full bg-[#272727] bg-cover bg-center"
          style={item.poster_url ? { backgroundImage: `url(${item.poster_url})` } : undefined}
        />
        <div className="space-y-2 p-3">
          <p className="line-clamp-1 text-sm font-medium text-zinc-100 group-hover:text-red-400">{item.title || "Untitled"}</p>
          <div className="flex items-center justify-between gap-2">
            <StatusBadge status={item.status} />
            <span className="text-[11px] text-zinc-500">{TYPE_LABEL[item.type]}</span>
          </div>
          <CompletenessBar completeness={item.completeness} />
        </div>
      </Link>
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-full border border-[#303030] bg-[#121212] px-3 py-2 text-xs text-zinc-200 focus:border-zinc-500 focus:outline-none"
    >
      {options.map(([v, l]) => (
        <option key={v || "any"} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}

function SavedViews({ views, onSave, onApply, onDelete }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-full border border-[#303030] px-3 py-2 text-xs text-zinc-200 hover:border-zinc-500"
        aria-expanded={open}
      >
        <Bookmark size={13} /> Views
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-64 rounded-xl border border-[#303030] bg-[#1a1a1a] p-2 shadow-xl">
          {views.length === 0 && <p className="px-2 py-2 text-xs text-zinc-500">No saved views yet. Set filters, then save them here.</p>}
          {views.map((v) => (
            <div key={v.name} className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-[#262626]">
              <button
                onClick={() => {
                  onApply(v);
                  setOpen(false);
                }}
                className="flex-1 truncate text-left text-sm text-zinc-200"
              >
                {v.name}
              </button>
              <button onClick={() => onDelete(v.name)} aria-label={`Delete view ${v.name}`} className="text-zinc-500 hover:text-red-400">
                <X size={13} />
              </button>
            </div>
          ))}
          <button
            onClick={() => {
              onSave();
              setOpen(false);
            }}
            className="mt-1 w-full rounded-lg border border-dashed border-[#3a3a3a] px-2 py-1.5 text-xs text-zinc-300 hover:border-zinc-500"
          >
            Save current filters as a view
          </button>
          <p className="mt-2 px-1 text-[10px] text-zinc-600">Views are saved in this browser.</p>
        </div>
      )}
    </div>
  );
}

function IconButton({ onClick, disabled, icon: Icon, label, danger }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`rounded-full p-1.5 transition-colors disabled:opacity-40 ${
        danger ? "text-zinc-500 hover:bg-red-950/40 hover:text-red-500" : "text-zinc-500 hover:bg-[#272727] hover:text-zinc-200"
      }`}
    >
      <Icon size={15} />
    </button>
  );
}

function Notice({ notice, onClose }) {
  const tone = {
    ok: "border-emerald-900/50 bg-emerald-950/30 text-emerald-300",
    warn: "border-amber-900/50 bg-amber-950/30 text-amber-200",
    error: "border-red-900/50 bg-red-950/30 text-red-300",
  }[notice.tone];
  return (
    <div className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${tone}`}>
      <div>
        <p>
          {notice.text}{" "}
          {notice.link && (
            <Link href={notice.link} className="font-semibold underline">
              Finish verification
            </Link>
          )}
        </p>
        {notice.details?.length > 0 && (
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-xs opacity-90">
            {notice.details.slice(0, 6).map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
      </div>
      <button onClick={onClose} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
        <X size={14} />
      </button>
    </div>
  );
}

function EmptyState({ onUpload }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#272727] py-20 text-center">
      <Eye size={28} className="mb-3 text-zinc-600" />
      <p className="text-sm font-medium text-zinc-300">Nothing here yet</p>
      <p className="mb-4 mt-1 text-xs text-zinc-500">Upload a movie, series or drama to get started.</p>
      <button
        onClick={onUpload}
        className="flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500"
      >
        <Plus size={16} />
        Upload
      </button>
    </div>
  );
}
