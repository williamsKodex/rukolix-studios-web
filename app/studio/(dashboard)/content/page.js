"use client";

import Link from "next/link";
import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Plus,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
  FileEdit,
  Trash2,
  Send,
  Undo2,
} from "lucide-react";
import UploadModal from "@/Components/studio/UploadModal";
import {
  listMovies,
  deleteMovie,
  publishMovie,
  unpublishMovie,
} from "@/lib/api/distributorContent";
import {
  listSeries,
  deleteSeries,
  publishSeries,
  unpublishSeries,
} from "@/lib/api/distributorSeries";
import {
  listReels,
  deleteReel,
  publishReel,
  unpublishReel,
} from "@/lib/api/distributorReels";
import { ApiError } from "@/lib/api/client";

const TABS = [
  { value: "all", label: "All" },
  { value: "movie", label: "Movies" },
  { value: "series", label: "Series" },
  { value: "reel", label: "Drama" },
];

const ACTIONS = {
  movie: {
    delete: deleteMovie,
    publish: publishMovie,
    unpublish: unpublishMovie,
  },
  series: {
    delete: deleteSeries,
    publish: publishSeries,
    unpublish: unpublishSeries,
  },
  reel: { delete: deleteReel, publish: publishReel, unpublish: unpublishReel },
};

export default function ContentPage() {
  return (
    <Suspense fallback={null}>
      <ContentPageInner />
    </Suspense>
  );
}

function ContentPageInner() {
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const searchParams = useSearchParams();
  const router = useRouter();

  // The header's "Create" button lives outside this page (it's in the
  // dashboard layout) and navigates here with ?upload=1 — this is what
  // actually opens the modal on arrival. The query param is stripped
  // right after so a refresh doesn't reopen it.
  useEffect(() => {
    if (searchParams.get("upload") === "1") {
      setShowUpload(true);
      router.replace("/studio/content");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [movies, series, reels] = await Promise.all([
        listMovies({ per_page: 50 }),
        listSeries({ per_page: 50 }),
        listReels({ per_page: 50 }),
      ]);

      const tag = (list, type) =>
        (list?.data || []).map((item) => ({ ...item, content_type: type }));

      const merged = [
        ...tag(movies, "movie"),
        ...tag(series, "series"),
        ...tag(reels, "reel"),
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      setItems(merged);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't load your content.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount; load() is also called imperatively after publish/unpublish/delete/upload.
    load();
  }, [load]);

  const visible =
    tab === "all" ? items : items.filter((i) => i.content_type === tab);

  async function handleAction(item, action) {
    setBusyId(item.id + item.content_type);
    try {
      await ACTIONS[item.content_type][action](item.id);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "That action failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item) {
    if (
      !confirm(`Delete "${item.title || "this drama"}"? This can't be undone.`)
    )
      return;
    await handleAction(item, "delete");
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto text-zinc-100">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Content</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage your movies, series, and dramas
          </p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold py-2 px-4 rounded-full transition-colors"
        >
          <Plus size={16} />
          Upload
        </button>
      </div>

      <div className="flex gap-1 border-b border-[#272727]">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.value
                ? "border-red-600 text-white"
                : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-950/30 border border-red-900/50 text-red-400 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-2 animate-pulse">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 bg-[#181818] border border-[#272727] rounded-xl"
            />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState onUpload={() => setShowUpload(true)} />
      ) : (
        <div className="bg-[#181818] border border-[#272727] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500 border-b border-[#272727]">
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Views</th>
                <th className="px-4 py-3 font-medium">Distribution</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <Row
                  key={item.content_type + item.id}
                  item={item}
                  busy={busyId === item.id + item.content_type}
                  onPublish={() => handleAction(item, "publish")}
                  onUnpublish={() => handleAction(item, "unpublish")}
                  onDelete={() => handleDelete(item)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onCreated={() => load()}
        />
      )}
    </div>
  );
}

function Row({ item, busy, onPublish, onUnpublish, onDelete }) {
  const isLive = item.status === "published" || item.status === "scheduled";
  const canSubmit = item.status === "draft" || item.status === "rejected";

  return (
    <tr className="border-b border-[#272727] last:border-0 hover:bg-[#1f1f1f]">
      <td className="px-4 py-3">
        <Link
          href={`/studio/content/details?type=${item.content_type}&id=${item.id}`}
          className="flex items-center gap-3 group"
        >
          <div
            className="w-10 h-14 rounded bg-[#272727] bg-cover bg-center flex-shrink-0"
            style={
              item.poster_url
                ? { backgroundImage: `url(${item.poster_url})` }
                : undefined
            }
          />
          <span className="font-medium text-zinc-200 group-hover:text-red-400 line-clamp-1 transition-colors">
            {item.title || "Untitled"}
          </span>
        </Link>
      </td>
      <td className="px-4 py-3 text-zinc-400 capitalize">
        {item.content_type}
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={item.status} />
      </td>
      <td className="px-4 py-3 text-zinc-400">
        {(item.views ?? 0).toLocaleString()}
      </td>
      <td className="px-4 py-3 text-zinc-400 capitalize">
        {(item.distribution_type || "").replace("_", "-")}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          {canSubmit && (
            <ActionButton
              onClick={onPublish}
              disabled={busy}
              icon={Send}
              label="Submit for review"
            />
          )}
          {isLive && (
            <ActionButton
              onClick={onUnpublish}
              disabled={busy}
              icon={Undo2}
              label="Pull to draft"
            />
          )}
          <ActionButton
            onClick={onDelete}
            disabled={busy}
            icon={Trash2}
            label="Delete"
            danger
          />
        </div>
      </td>
    </tr>
  );
}

function ActionButton({ onClick, disabled, icon: Icon, label, danger }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      className={`p-1.5 rounded-full transition-colors disabled:opacity-40 ${
        danger
          ? "text-zinc-500 hover:text-red-500 hover:bg-red-950/40"
          : "text-zinc-500 hover:text-zinc-200 hover:bg-[#272727]"
      }`}
    >
      <Icon size={15} />
    </button>
  );
}

function StatusBadge({ status }) {
  const config = {
    published: {
      icon: CheckCircle2,
      cls: "bg-emerald-950/60 text-emerald-400 border-emerald-800/50",
    },
    scheduled: {
      icon: Clock,
      cls: "bg-blue-950/60 text-blue-400 border-blue-800/50",
    },
    pending_review: {
      icon: Clock,
      cls: "bg-amber-950/60 text-amber-400 border-amber-800/50",
    },
    rejected: {
      icon: XCircle,
      cls: "bg-red-950/60 text-red-400 border-red-800/50",
    },
    draft: {
      icon: FileEdit,
      cls: "bg-zinc-800/60 text-zinc-400 border-zinc-700/50",
    },
  }[status] || {
    icon: FileEdit,
    cls: "bg-zinc-800/60 text-zinc-400 border-zinc-700/50",
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium border capitalize ${config.cls}`}
    >
      <Icon size={11} />
      {status.replace("_", " ")}
    </span>
  );
}

function EmptyState({ onUpload }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 border border-dashed border-[#272727] rounded-xl">
      <Eye size={28} className="text-zinc-600 mb-3" />
      <p className="text-sm text-zinc-300 font-medium">Nothing here yet</p>
      <p className="text-xs text-zinc-500 mt-1 mb-4">
        Upload a movie, series, or drama to get started.
      </p>
      <button
        onClick={onUpload}
        className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold py-2 px-4 rounded-full transition-colors"
      >
        <Plus size={16} />
        Upload
      </button>
    </div>
  );
}
