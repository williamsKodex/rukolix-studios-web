"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Clapperboard, X } from "lucide-react";
import { listReelCollectionItems, createReelCollectionItem, deleteReelCollectionItem } from "@/lib/api/distributorReelCollections";
import { uploadContentAsset } from "@/lib/uploads/uploadContentAsset";
import { ApiError } from "@/lib/api/client";

export default function ReelCollectionsPanel({ reelId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState(null);

  function load() {
    setLoading(true);
    listReelCollectionItems(reelId)
      .then(setItems)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load clips."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount; load() is also called imperatively after mutations (add/delete clip).
    load();
  }, [reelId]);

  async function handleDelete(item) {
    if (!confirm(`Delete "${item.title || "this clip"}"?`)) return;
    try {
      await deleteReelCollectionItem(reelId, item.id);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed.");
    }
  }

  return (
    <div className="bg-[#181818] border border-[#272727] rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-zinc-200">
          Clips {items.length > 0 && <span className="text-zinc-500 font-normal">({items.length})</span>}
        </h2>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 text-xs bg-[#272727] hover:bg-[#383838] text-zinc-200 py-1.5 px-3 rounded-full transition-colors"
        >
          <Plus size={14} /> Add clip
        </button>
      </div>

      {error && <p className="text-xs text-red-400 mb-3">{error}</p>}

      {loading ? (
        <div className="space-y-2 animate-pulse">
          {[0, 1].map((i) => <div key={i} className="h-12 bg-[#121212] rounded-lg" />)}
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-zinc-500 py-6 text-center">
          No clips yet. Optional — a reel can also stand alone with just its own video.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between bg-[#121212] border border-[#272727] rounded-lg px-3 py-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Clapperboard size={16} className="text-zinc-500 flex-shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm text-zinc-200 truncate">
                    S{item.season ?? 1}E{item.reels_number} — {item.title || "Untitled"}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {item.video_url ? "Video attached" : "No video yet"}
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDelete(item)}
                className="p-1.5 text-zinc-500 hover:text-red-500 hover:bg-red-950/40 rounded-full transition-colors flex-shrink-0"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <AddReelCollectionItemModal
          reelId={reelId}
          nextNumber={items.length + 1}
          onClose={() => setShowAdd(false)}
          onCreated={() => {
            setShowAdd(false);
            load();
          }}
        />
      )}
    </div>
  );
}

function AddReelCollectionItemModal({ reelId, nextNumber, onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", reels_number: nextNumber, season: 1, description: "" });
  const [video, setVideo] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(null);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const body = new FormData();
      if (form.title) body.append("title", form.title);
      body.append("reels_number", form.reels_number);
      body.append("season", form.season);
      if (form.description) body.append("description", form.description);

      const item = await createReelCollectionItem(reelId, body);

      if (video) {
        setProgress(0);
        await uploadContentAsset({
          contentType: "reels_collection",
          contentId: item.id,
          field: "video",
          file: video,
          onProgress: setProgress,
        });
        setProgress(null);
      }

      onCreated();
    } catch (err) {
      setProgress(null);
      setError(err instanceof ApiError ? err.message : err?.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/70" onClick={submitting ? undefined : onClose} />
      <div className="relative w-full max-w-md bg-[#181818] border border-[#272727] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-zinc-100">Add clip</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-[#272727] rounded-full text-zinc-400">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Title (optional)</label>
            <input
              value={form.title}
              onChange={update("title")}
              className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Season</label>
              <input
                type="number"
                min="1"
                value={form.season}
                onChange={update("season")}
                className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Clip #</label>
              <input
                type="number"
                min="1"
                required
                value={form.reels_number}
                onChange={update("reels_number")}
                className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Video (optional now, can add later)</label>
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setVideo(e.target.files?.[0] || null)}
              className="w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-[#272727] file:text-zinc-200 file:text-xs hover:file:bg-[#3f3f3f]"
            />
          </div>

          {error && (
            <p className="text-xs text-red-500 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {progress !== null && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-zinc-400">
                <span>Uploading video…</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 bg-[#272727] rounded-full overflow-hidden">
                <div className="h-full bg-red-600 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-sm font-medium rounded-full py-2 transition-colors"
          >
            {submitting ? "Saving…" : "Add clip"}
          </button>
        </form>
      </div>
    </div>
  );
}
