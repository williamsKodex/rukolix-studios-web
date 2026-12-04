"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArchiveRestore,
  Send,
  Undo2,
  Clock,
  Plus,
  Trash2,
  Upload as UploadIcon,
} from "lucide-react";
import {
  getMovie,
  updateMovie,
  publishMovie,
  scheduleMovie,
  unpublishMovie,
} from "@/lib/api/distributorContent";
import {
  getSeries,
  updateSeries,
  publishSeries,
  scheduleSeries,
  unpublishSeries,
} from "@/lib/api/distributorSeries";
import {
  getReel,
  updateReel,
  publishReel,
  scheduleReel,
  unpublishReel,
} from "@/lib/api/distributorReels";
import { uploadContentAsset } from "@/lib/uploads/uploadContentAsset";
import EpisodesPanel from "@/Components/studio/ContentDetails/EpisodesPanel";
import ReelCollectionsPanel from "@/Components/studio/ContentDetails/ReelCollectionsPanel";
import DirectorPicker from "@/Components/studio/DirectorPicker";
import ActorPicker from "@/Components/studio/ActorPicker";
import TaxonomyPicker from "@/Components/studio/TaxonomyPicker";
import { listGenres, listTags } from "@/lib/api/distributorTaxonomy";
import {
  MATURITY_RATINGS,
  RESOLUTIONS,
  AUDIO_QUALITIES,
} from "@/lib/constants/contentOptions";
import { ApiError } from "@/lib/api/client";
import { bulkAction, getLibraryOptions } from "@/lib/api/studioLibrary";
import { StatusBadge, TYPE_LABEL } from "@/Components/studio/library/status";
import ProfessionalDetails from "@/Components/studio/library/ProfessionalDetails";
import { TitleHistory, TitleOverview } from "@/Components/studio/library/TitlePanels";
import RightsPanel from "@/Components/studio/rights/RightsPanel";
import { DeliveryPanel } from "@/Components/studio/library/DeliveryPanels";
import TitleAnalytics from "@/Components/studio/analytics/TitleAnalytics";
import TitleAssistant from "@/Components/studio/ai/TitleAssistant";
import { useAuth } from "@/context/AuthContext";

const TABS = [
  { value: "overview", label: "Overview" },
  { value: "details", label: "Details & files" },
  { value: "delivery", label: "Delivery" },
  { value: "analytics", label: "Analytics" },
  { value: "rights", label: "Rights" },
  { value: "history", label: "History" },
  { value: "assistant", label: "AI assistant" },
];

const API = {
  movie: {
    get: getMovie,
    update: updateMovie,
    publish: publishMovie,
    schedule: scheduleMovie,
    unpublish: unpublishMovie,
  },
  series: {
    get: getSeries,
    update: updateSeries,
    publish: publishSeries,
    schedule: scheduleSeries,
    unpublish: unpublishSeries,
  },
  reel: {
    get: getReel,
    update: updateReel,
    publish: publishReel,
    schedule: scheduleReel,
    unpublish: unpublishReel,
  },
};

// video/trailer for every type go through the direct-upload session
// flow -- Mux/Bunny Stream have no synchronous "store a file"
// capability, so even reel video (previously simple-proxied) needs it.
const USES_UPLOAD_SESSION = { movie: true, series: true, reel: true };

const FIELD_SETS = {
  movie: {
    title: true,
    description: true,
    release_year: true,
    duration: true,
    video: true,
    trailer: true,
    banner: true,
    is_made_for_kids: true,
    seasons: false,
  },
  series: {
    title: true,
    description: true,
    release_year: true,
    duration: false,
    video: false,
    trailer: true,
    banner: true,
    is_made_for_kids: true,
    seasons: true,
  },
  reel: {
    title: false,
    description: true,
    release_year: true,
    duration: false,
    video: true,
    trailer: false,
    banner: true,
    is_made_for_kids: false,
    seasons: true,
  },
};

export default function ContentDetailsPage() {
  return (
    <Suspense fallback={null}>
      <ContentDetails />
    </Suspense>
  );
}

function ContentDetails() {
  const searchParams = useSearchParams();
  const type = searchParams.get("type");
  const id = searchParams.get("id");
  const router = useRouter();

  const [content, setContent] = useState(null);
  const [form, setForm] = useState(null);
  const [director, setDirector] = useState({ id: null, name: "" });
  const [actors, setActors] = useState([]);
  const [genres, setGenres] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(null); // { field, percent }
  const [scheduleDate, setScheduleDate] = useState("");
  const [tab, setTab] = useState(() => (TABS.some((t) => t.value === searchParams.get("tab")) ? searchParams.get("tab") : "overview"));
  // Bumped after every change so the Overview and History tabs refetch.
  const [version, setVersion] = useState(0);
  const [options, setOptions] = useState(null);
  const bump = () => setVersion((v) => v + 1);
  const { can } = useAuth();

  useEffect(() => {
    getLibraryOptions()
      .then(setOptions)
      .catch(() => {});
  }, []);

  const api = API[type];
  const fields = FIELD_SETS[type];

  const load = useCallback(() => {
    if (!api) return;
    setLoading(true);
    api
      .get(id)
      .then((data) => {
        setContent(data);
        setForm({
          title: data.title || "",
          description: data.description || "",
          release_year: data.release_year || "",
          duration: data.duration || "",
          seasons: data.seasons || "",
          language: data.language || "",
          maturity_rating: data.maturity_rating || "PG-13",
          resolution: data.resolution || "HD",
          audio_quality: data.audio_quality || "Stereo",
          is_made_for_kids: !!data.is_made_for_kids,
          distribution_type: data.distribution_type || "non_exclusive",
        });
        setDirector({
          id: data.director_id || null,
          name: data.director?.name || "",
        });
        setActors((data.actors || []).map((a) => ({ id: a.id, name: a.name })));
        setGenres((data.genres || []).map((g) => ({ id: g.id, name: g.name })));
        setTags((data.tags || []).map((t) => ({ id: t.id, name: t.name })));
      })
      .catch((err) =>
        setError(
          err instanceof ApiError ? err.message : "Couldn't load this title.",
        ),
      )
      .finally(() => setLoading(false));
  }, [api, id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount; load() is also called imperatively after saves/uploads.
    load();
  }, [load]);

  if (!api) {
    return (
      <p className="text-sm text-red-400">
        Unknown content type &quot;{type}&quot;.
      </p>
    );
  }

  function update(field) {
    return (e) => {
      const value =
        e.target.type === "checkbox" ? e.target.checked : e.target.value;
      setForm((f) => ({ ...f, [field]: value }));
    };
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (typeof value === "boolean") {
          body.append(key, value ? "1" : "0");
        } else if (value !== "" && value !== null) {
          body.append(key, value);
        }
      });
      if (director.id) {
        body.append("director_id", director.id);
      } else if (director.name?.trim()) {
        body.append("director_name", director.name.trim());
      }
      actors.forEach((a) => {
        if (a.id) {
          body.append("actor_ids[]", a.id);
        } else if (a.name?.trim()) {
          body.append("actor_names[]", a.name.trim());
        }
      });
      genres.forEach((g) => body.append("genre_ids[]", g.id));
      tags.forEach((t) => body.append("tag_ids[]", t.id));
      // Content Details always manages the FULL cast/genre/tag list,
      // unlike a partial poster-only update -- an empty array means
      // "remove everyone/everything," but FormData sends nothing at
      // all for an empty array, so the backend can't tell "untouched"
      // from "cleared" just by checking whether the keys are present.
      // These markers make that explicit.
      body.append("sync_actors", "1");
      body.append("sync_genres", "1");
      body.append("sync_tags", "1");
      const updated = await api.update(id, body);
      setContent(updated);
      setDirector({
        id: updated.director_id || null,
        name: updated.director?.name || "",
      });
      setActors(
        (updated.actors || []).map((a) => ({ id: a.id, name: a.name })),
      );
      setGenres(
        (updated.genres || []).map((g) => ({ id: g.id, name: g.name })),
      );
      setTags((updated.tags || []).map((t) => ({ id: t.id, name: t.name })));
      setSavedAt(new Date());
      bump();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAssetReplace(field, file) {
    setError(null);
    if (USES_UPLOAD_SESSION[type]) {
      setUploadProgress({ field, percent: 0 });
      try {
        await uploadContentAsset({
          contentType: type,
          contentId: id,
          field,
          file,
          onProgress: (percent) => setUploadProgress({ field, percent }),
        });
        load();
        bump();
      } catch (err) {
        setError(err?.message || "Upload failed.");
      } finally {
        setUploadProgress(null);
      }
    } else {
      // Reels: simple proxy via the update endpoint.
      setSaving(true);
      try {
        const body = new FormData();
        body.append(field, file);
        const updated = await api.update(id, body);
        setContent(updated);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Upload failed.");
      } finally {
        setSaving(false);
      }
    }
  }

  async function handlePosterReplace(file) {
    setSaving(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("poster", file);
      const updated = await api.update(id, body);
      setContent(updated);
      bump();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleBannerReplace(file) {
    setSaving(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("banner", file);
      const updated = await api.update(id, body);
      setContent(updated);
      bump();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish() {
    setError(null);
    try {
      const updated = await api.publish(id);
      setContent(updated);
      bump();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't submit for review.",
      );
    }
  }

  async function handleSchedule() {
    if (!scheduleDate) return;
    setError(null);
    try {
      const updated = await api.schedule(
        id,
        new Date(scheduleDate).toISOString(),
      );
      setContent(updated);
      bump();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't schedule.");
    }
  }

  async function handleUnpublish() {
    setError(null);
    try {
      const updated = await api.unpublish(id);
      setContent(updated);
      bump();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't pull to draft.",
      );
    }
  }

  async function handleRestore() {
    setError(null);
    try {
      await bulkAction("restore", [{ type, id: Number(id) }]);
      load();
      bump();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't restore this title.");
    }
  }

  // Professional details are sent as JSON to the same update endpoint.
  async function saveProfessional(values) {
    const updated = await api.update(id, values);
    setContent(updated);
    bump();
    return updated;
  }

  if (loading) {
    return <DetailsSkeleton />;
  }

  if (!content) {
    return <p className="text-sm text-red-400">{error || "Not found."}</p>;
  }

  const canSubmit = ["draft", "rejected", "changes_requested"].includes(content.status);
  const isLive =
    content.status === "published" || content.status === "scheduled";

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-zinc-100">
      <div className="flex items-center gap-3">
        <Link
          href="/studio/content"
          className="p-2 hover:bg-[#272727] rounded-full text-zinc-400"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold truncate">
            {content.title || "Untitled"}
          </h1>
          <p className="text-xs text-zinc-500">
            {TYPE_LABEL[type] || type} · #{id}
          </p>
        </div>
        <StatusBadge status={content.status} />
      </div>

      {error && (
        <div className="bg-red-950/30 border border-red-900/50 text-red-400 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {["rejected", "changes_requested"].includes(content.status) && content.rejection_reason && (
        <div className="bg-amber-950/30 border border-amber-900/50 text-amber-300 text-sm rounded-xl px-4 py-3">
          <span className="font-medium">
            {content.status === "rejected" ? "Not approved: " : "Changes requested: "}
          </span>
          {content.rejection_reason}
        </div>
      )}

      {content.status === "archived" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-zinc-300">
          <span>This title is archived. It isn&apos;t visible anywhere until you restore it.</span>
          <button
            onClick={handleRestore}
            className="flex items-center gap-1.5 rounded-full bg-[#272727] px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-[#383838]"
          >
            <ArchiveRestore size={13} /> Restore to draft
          </button>
        </div>
      )}

      <div className="flex gap-1 border-b border-[#272727]">
        {TABS.filter((t) => t.value !== "assistant" || can("ai.use")).map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.value ? "border-red-600 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <TitleOverview
          type={type}
          id={id}
          version={version}
          onGoToDetails={() => setTab("details")}
          onShowHistory={() => setTab("history")}
          onGoToTab={(t) => setTab(t)}
        />
      )}

      {tab === "delivery" && <DeliveryPanel type={type} id={id} />}

      {tab === "assistant" && can("ai.use") && (
        <TitleAssistant
          type={type}
          id={id}
          canEdit={can("content.edit_metadata")}
          onApply={(s) => {
            if (s.description !== undefined) setForm((f) => ({ ...f, description: s.description }));
            if (s.genres) setGenres(s.genres.map((g) => ({ id: g.id, name: g.name })));
            if (s.tags) setTags(s.tags.map((t) => ({ id: t.id, name: t.name })));
            setTab("details");
          }}
        />
      )}

      {tab === "analytics" && <TitleAnalytics type={type} id={id} />}

      {tab === "rights" && <RightsPanel type={type} id={id} />}

      {tab === "history" && <TitleHistory type={type} id={id} version={version} />}

      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${tab === "details" ? "" : "hidden"}`}>
        {/* Left: metadata form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#181818] border border-[#272727] rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-200">Details</h2>

            {fields.title && (
              <Field label="Title">
                <input
                  value={form.title}
                  onChange={update("title")}
                  className={inputClass}
                />
              </Field>
            )}

            {fields.description && (
              <Field label="Description">
                <textarea
                  value={form.description}
                  onChange={update("description")}
                  rows={3}
                  className={inputClass}
                />
              </Field>
            )}

            <div className="grid grid-cols-2 gap-4">
              {fields.release_year && (
                <Field label="Release year">
                  <input
                    type="number"
                    value={form.release_year}
                    onChange={update("release_year")}
                    className={inputClass}
                  />
                </Field>
              )}
              {fields.duration && (
                <Field label="Duration (minutes)">
                  <input
                    type="number"
                    value={form.duration}
                    onChange={update("duration")}
                    className={inputClass}
                  />
                </Field>
              )}
              {fields.seasons && (
                <Field label="Seasons">
                  <input
                    type="number"
                    min="1"
                    value={form.seasons}
                    onChange={update("seasons")}
                    className={inputClass}
                  />
                </Field>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Director">
                <DirectorPicker value={director} onChange={setDirector} />
              </Field>
              <Field label="Language">
                <input
                  value={form.language}
                  onChange={update("language")}
                  placeholder="English"
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <TaxonomyPicker
                label="Genres"
                fetchOptions={listGenres}
                selected={genres}
                onChange={setGenres}
              />
              <TaxonomyPicker
                label="Tags"
                fetchOptions={listTags}
                selected={tags}
                onChange={setTags}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <Field label="Maturity rating">
                <select
                  value={form.maturity_rating}
                  onChange={update("maturity_rating")}
                  className={inputClass}
                >
                  {MATURITY_RATINGS.map((group) => (
                    <optgroup key={group.group} label={group.group}>
                      {group.options.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </Field>
              <Field label="Resolution">
                <select
                  value={form.resolution}
                  onChange={update("resolution")}
                  className={inputClass}
                >
                  {RESOLUTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Audio quality">
                <select
                  value={form.audio_quality}
                  onChange={update("audio_quality")}
                  className={inputClass}
                >
                  {AUDIO_QUALITIES.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="flex items-center gap-6">
              {fields.is_made_for_kids && (
                <label className="flex items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={form.is_made_for_kids}
                    onChange={update("is_made_for_kids")}
                  />
                  Made for kids
                </label>
              )}
            </div>

            {/* <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Distribution method</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "non_exclusive", label: "Non-Exclusive" },
                  { value: "exclusive", label: "Exclusive" },
                ].map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, distribution_type: d.value }))}
                    className={`text-sm rounded-lg border py-2 transition-colors ${
                      form.distribution_type === d.value
                        ? "border-red-600 bg-red-600/10 text-zinc-100"
                        : "border-[#272727] text-zinc-400 hover:border-[#3f3f3f]"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div> */}

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-sm font-medium rounded-full px-5 py-2 transition-colors"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
              {savedAt && (
                <span className="text-xs text-zinc-500">
                  Saved {savedAt.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>

          {(type === "movie" || type === "series") && (
            <ProfessionalDetails key={content.id} content={content} options={options} onSave={saveProfessional} />
          )}

          {type === "series" && <EpisodesPanel seriesId={id} />}
          {type === "reel" && <ReelCollectionsPanel reelId={id} />}
        </div>

        {/* Right: assets + status/actions */}
        <div className="space-y-6">
          <AssetsPanel
            type={type}
            fields={fields}
            content={content}
            uploadProgress={uploadProgress}
            onReplace={handleAssetReplace}
            onPosterReplace={handlePosterReplace}
            onBannerReplace={handleBannerReplace}
          />

          <div className="bg-[#181818] border border-[#272727] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-zinc-200 mb-1">
              Publish
            </h2>

            {canSubmit && (
              <>
                <button
                  onClick={handlePublish}
                  className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-full py-2 transition-colors"
                >
                  <Send size={14} /> Submit for review
                </button>
                <div className="flex items-center gap-2">
                  <input
                    type="datetime-local"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className={`${inputClass} flex-1`}
                  />
                  <button
                    onClick={handleSchedule}
                    disabled={!scheduleDate}
                    className="flex items-center gap-1.5 bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-zinc-200 text-xs font-medium rounded-full px-3 py-2 transition-colors whitespace-nowrap"
                  >
                    <Clock size={13} /> Schedule
                  </button>
                </div>
                <p className="text-[11px] text-zinc-500">
                  Submitting doesn&apos;t publish immediately. Rukolix reviews
                  it first.
                </p>
              </>
            )}

            {content.status === "pending_review" && (
              <p className="text-xs text-amber-400 flex items-center gap-1.5">
                <Clock size={13} /> Rukolix is reviewing this title.
              </p>
            )}

            {content.status === "archived" && (
              <p className="text-xs text-zinc-500">Restore this title to draft before submitting it.</p>
            )}

            {isLive && (
              <button
                onClick={handleUnpublish}
                className="w-full flex items-center justify-center gap-2 bg-[#272727] hover:bg-[#383838] text-zinc-200 text-sm font-medium rounded-full py-2 transition-colors"
              >
                <Undo2 size={14} /> Pull to draft
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AssetsPanel({
  type,
  fields,
  content,
  uploadProgress,
  onReplace,
  onPosterReplace,
  onBannerReplace,
}) {
  return (
    <div className="bg-[#181818] border border-[#272727] rounded-xl p-5 space-y-4">
      <h2 className="text-sm font-semibold text-zinc-200">Assets</h2>

      <AssetSlot
        label="Poster"
        previewUrl={content.poster_url}
        isImage
        onFile={onPosterReplace}
        uploading={false}
      />

      {fields.banner && (
        <AssetSlot
          label="Banner"
          previewUrl={content.banner_url}
          isImage
          onFile={onBannerReplace}
          uploading={false}
        />
      )}

      {fields.video && (
        <AssetSlot
          label={type === "series" ? "Video (managed per-episode)" : "Video"}
          previewUrl={content.video_url}
          disabled={type === "series"}
          onFile={(file) => onReplace("video", file)}
          uploading={uploadProgress?.field === "video"}
          progress={
            uploadProgress?.field === "video" ? uploadProgress.percent : null
          }
        />
      )}

      {fields.trailer && (
        <AssetSlot
          label="Trailer"
          previewUrl={content.trailer_url}
          onFile={(file) => onReplace("trailer", file)}
          uploading={uploadProgress?.field === "trailer"}
          progress={
            uploadProgress?.field === "trailer" ? uploadProgress.percent : null
          }
        />
      )}
    </div>
  );
}

function AssetSlot({
  label,
  previewUrl,
  isImage,
  disabled,
  onFile,
  uploading,
  progress,
}) {
  const isPlaceholderVideo = previewUrl?.startsWith("mux://");

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs text-zinc-400">{label}</label>
        {previewUrl && !isPlaceholderVideo && (
          <span className="text-[11px] text-emerald-400">Attached</span>
        )}
        {isPlaceholderVideo && (
          <span className="text-[11px] text-amber-400">Processing…</span>
        )}
      </div>

      {isImage && previewUrl && (
        <div
          className="w-full aspect-[2/3] max-w-[120px] rounded-lg bg-[#121212] bg-cover bg-center border border-[#272727] mb-2"
          style={{ backgroundImage: `url(${previewUrl})` }}
        />
      )}

      {!isImage && previewUrl && !isPlaceholderVideo && (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <video
          key={previewUrl}
          src={previewUrl}
          controls
          preload="metadata"
          className="w-full max-w-[220px] aspect-video rounded-lg bg-black border border-[#272727] mb-2"
        />
      )}

      {!disabled && (
        <>
          <input
            type="file"
            accept={isImage ? "image/*" : "video/*"}
            disabled={uploading}
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
            className="w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-[#272727] file:text-zinc-200 file:text-xs hover:file:bg-[#3f3f3f] disabled:opacity-50"
          />
          {uploading && progress !== null && (
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-[11px] text-zinc-500">
                <span>Uploading…</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1 bg-[#272727] rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </>
      )}
      {disabled && (
        <p className="text-[11px] text-zinc-500">
          Add episodes below to attach video.
        </p>
      )}
    </div>
  );
}

const inputClass =
  "w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none";

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs text-zinc-400 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
      <div className="h-8 bg-[#181818] rounded-lg w-1/3" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-96 bg-[#181818] border border-[#272727] rounded-xl" />
        <div className="h-96 bg-[#181818] border border-[#272727] rounded-xl" />
      </div>
    </div>
  );
}
