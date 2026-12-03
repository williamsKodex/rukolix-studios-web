"use client";

import { useState } from "react";
import { X, Film, Tv, Clapperboard, Plus, Trash2 } from "lucide-react";
import DirectorPicker from "@/Components/studio/DirectorPicker";
import ActorPicker from "@/Components/studio/ActorPicker";
import TaxonomyPicker from "@/Components/studio/TaxonomyPicker";
import { listGenres, listTags } from "@/lib/api/distributorTaxonomy";
import { MATURITY_RATINGS, RESOLUTIONS, AUDIO_QUALITIES } from "@/lib/constants/contentOptions";
import { createMovie } from "@/lib/api/distributorContent";
import { createSeries } from "@/lib/api/distributorSeries";
import { createReel } from "@/lib/api/distributorReels";
import { initiateUpload, completeUpload } from "@/lib/api/distributorUploads";
import { uploadFileDirectly } from "@/lib/uploads/directUpload";
import { uploadContentAsset } from "@/lib/uploads/uploadContentAsset";
import { ApiError } from "@/lib/api/client";

const TYPES = [
  {
    value: "movie",
    label: "Movie",
    icon: Film,
    description: "A single feature-length title with its own video file.",
  },
  {
    value: "series",
    label: "Series",
    icon: Tv,
    description:
      "A show with seasons/episodes. Episodes are uploaded separately once the series exists.",
  },
  {
    value: "reel",
    label: "Reel",
    icon: Clapperboard,
    description: "Short-form vertical video.",
  },
];

const DISTRIBUTION_TYPES = [
  {
    value: "non_exclusive",
    label: "Non-Exclusive",
    hint: "Also available elsewhere. Lower revenue share.",
  },
  {
    value: "exclusive",
    label: "Exclusive",
    hint: "Rukolix-only. Higher revenue share.",
  },
];

// Which base fields apply per type -- drives the generic form below.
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
    title: true,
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

const CREATE_FN = {
  movie: createMovie,
  series: createSeries,
  reel: createReel,
};

// Movies/series route video+trailer through the direct-to-provider
// upload session flow (large files never touch the Laravel server).
// Reels stay on the simple proxy-upload path -- short-form clips are
// small enough that it's not worth the extra round trip.
// Video/trailer all go through the direct-to-provider upload session
// flow now -- Mux/Bunny Stream have no synchronous "store a file"
// capability, so even reels (previously simple-proxied) need it.
const USES_UPLOAD_SESSION = { movie: true, series: true, reel: true };

const EMPTY_FORM = {
  title: "",
  description: "",
  release_year: "",
  duration: "",
  seasons: "",
  language: "",
  maturity_rating: "PG-13",
  resolution: "HD",
  audio_quality: "Stereo",
  is_downloadable: false,
  is_made_for_kids: false,
  distribution_type: "non_exclusive",
};

export default function UploadModal({ onClose, onCreated }) {
  const [type, setType] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [files, setFiles] = useState({
    video: null,
    poster: null,
    trailer: null,
    banner: null,
  });
  const [director, setDirector] = useState({ id: null, name: "" });
  const [actors, setActors] = useState([]);
  const [genres, setGenres] = useState([]);
  const [tags, setTags] = useState([]);
  const [subtitles, setSubtitles] = useState([]);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(null); // { phase: 'video'|'trailer', percent }

  const fields = type ? FIELD_SETS[type] : null;

  function update(field) {
    return (e) => {
      const value =
        e.target.type === "checkbox" ? e.target.checked : e.target.value;
      setForm((f) => ({ ...f, [field]: value }));
    };
  }

  function updateFile(field) {
    return (e) =>
      setFiles((f) => ({ ...f, [field]: e.target.files?.[0] || null }));
  }

  function addSubtitleRow() {
    setSubtitles((s) => [...s, { language: "", url: "" }]);
  }

  function updateSubtitle(index, key, value) {
    setSubtitles((s) =>
      s.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
    );
  }

  function removeSubtitle(index) {
    setSubtitles((s) => s.filter((_, i) => i !== index));
  }

  async function uploadAsset(contentType, contentId, field, file) {
    setProgress({ phase: field, percent: 0 });
    const { provider } = await uploadContentAsset({
      contentType,
      contentId,
      field,
      file,
      onProgress: (percent) => setProgress({ phase: field, percent }),
    });
    setProgress(null);
    return provider;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const body = new FormData();

      if (fields.title) body.append("title", form.title);
      if (fields.description) body.append("description", form.description);
      if (fields.release_year && form.release_year)
        body.append("release_year", form.release_year);
      if (fields.duration && form.duration)
        body.append("duration", form.duration);
      if (fields.seasons && form.seasons) body.append("seasons", form.seasons);
      if (form.language) body.append("language", form.language);
      body.append("maturity_rating", form.maturity_rating);
      body.append("resolution", form.resolution);
      body.append("audio_quality", form.audio_quality);
      body.append("is_downloadable", form.is_downloadable ? "1" : "0");
      if (fields.is_made_for_kids)
        body.append("is_made_for_kids", form.is_made_for_kids ? "1" : "0");
      body.append("distribution_type", form.distribution_type);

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

      // Since every type now uses the upload-session flow for video,
      // this branch is effectively dead, but kept as a safety net in
      // case a future type is added back onto simple proxy upload.
      if (!USES_UPLOAD_SESSION[type]) {
        if (fields.video && files.video) body.append("video", files.video);
      }
      if (files.poster) body.append("poster", files.poster);
      if (fields.banner && files.banner) body.append("banner", files.banner);

      subtitles
        .filter((s) => s.language && s.url)
        .forEach((s, i) => {
          body.append(`subtitles[${i}][language]`, s.language);
          body.append(`subtitles[${i}][url]`, s.url);
        });

      const created = await CREATE_FN[type](body);

      // Movies/series: large video/trailer go through the direct-to-
      // provider session flow now that we have a content id.
      if (USES_UPLOAD_SESSION[type]) {
        if (fields.video && files.video) {
          await uploadAsset(type, created.id, "video", files.video);
        }
        if (fields.trailer && files.trailer) {
          await uploadAsset(type, created.id, "trailer", files.trailer);
        }
      }

      onCreated?.(type, created);
      onClose();
    } catch (err) {
      setProgress(null);
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors || {});
      } else {
        setError(err?.message || "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/70"
        onClick={submitting ? undefined : onClose}
      />

      <div className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#181818] border border-[#272727] rounded-2xl">
        <div className="sticky top-0 bg-[#181818] border-b border-[#272727] px-5 py-4 flex items-center justify-between z-10">
          <h2 className="text-sm font-semibold text-zinc-100">
            {type
              ? `Upload ${TYPES.find((t) => t.value === type).label}`
              : "What are you uploading?"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#272727] rounded-full text-zinc-400"
          >
            <X size={18} />
          </button>
        </div>

        {!type ? (
          <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setType(t.value)}
                className="text-left border border-[#272727] hover:border-red-600 hover:bg-red-600/5 rounded-xl p-4 transition-colors"
              >
                <t.icon size={22} className="text-red-500 mb-2" />
                <div className="text-sm font-medium text-zinc-100">
                  {t.label}
                </div>
                <div className="text-xs text-zinc-500 mt-1">
                  {t.description}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-5">
            {fields.title && (
              <Field label="Title" error={fieldErrors.title}>
                <input
                  required
                  value={form.title}
                  onChange={update("title")}
                  className={inputClass(fieldErrors.title)}
                />
              </Field>
            )}

            {fields.description && (
              <Field label="Description">
                <textarea
                  value={form.description}
                  onChange={update("description")}
                  rows={3}
                  className={inputClass()}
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
                    placeholder="2026"
                    className={inputClass()}
                  />
                </Field>
              )}
              {fields.duration && (
                <Field label="Duration (minutes)">
                  <input
                    type="number"
                    value={form.duration}
                    onChange={update("duration")}
                    className={inputClass()}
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
                    className={inputClass()}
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
                  className={inputClass()}
                />
              </Field>
            </div>

            <Field label="Cast">
              <ActorPicker value={actors} onChange={setActors} />
            </Field>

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
                  className={inputClass()}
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
                  className={inputClass()}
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
                  className={inputClass()}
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
              <label className="flex items-center gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={form.is_downloadable}
                  onChange={update("is_downloadable")}
                />
                Downloadable
              </label>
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

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">
                Distribution method
              </label>
              <div className="grid grid-cols-2 gap-3">
                {DISTRIBUTION_TYPES.map((d) => (
                  <button
                    type="button"
                    key={d.value}
                    onClick={() =>
                      setForm((f) => ({ ...f, distribution_type: d.value }))
                    }
                    className={`text-left rounded-lg border p-3 transition-colors ${
                      form.distribution_type === d.value
                        ? "border-red-600 bg-red-600/10"
                        : "border-[#272727] hover:border-[#3f3f3f]"
                    }`}
                  >
                    <div className="text-sm font-medium text-zinc-100">
                      {d.label}
                    </div>
                    <div className="text-xs text-zinc-500 mt-0.5">{d.hint}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {fields.video && (
                <Field
                  label={
                    type === "reel"
                      ? "Video (required to publish)"
                      : "Video file"
                  }
                  error={fieldErrors.video}
                >
                  <input
                    type="file"
                    accept="video/*"
                    onChange={updateFile("video")}
                    className={fileInputClass}
                  />
                </Field>
              )}
              <Field label="Poster image">
                <input
                  type="file"
                  accept="image/*"
                  onChange={updateFile("poster")}
                  className={fileInputClass}
                />
              </Field>
              {fields.trailer && (
                <Field label="Trailer (optional)">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={updateFile("trailer")}
                    className={fileInputClass}
                  />
                </Field>
              )}
              {fields.banner && (
                <Field label="Banner image (optional)">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={updateFile("banner")}
                    className={fileInputClass}
                  />
                </Field>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-zinc-400">Subtitles</label>
                <button
                  type="button"
                  onClick={addSubtitleRow}
                  className="flex items-center gap-1 text-xs text-red-500 hover:text-red-400"
                >
                  <Plus size={14} /> Add language
                </button>
              </div>
              <div className="space-y-2">
                {subtitles.map((row, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      placeholder="en"
                      value={row.language}
                      onChange={(e) =>
                        updateSubtitle(i, "language", e.target.value)
                      }
                      className={`${inputClass()} w-20`}
                    />
                    <input
                      placeholder="https://…/subtitles.vtt"
                      value={row.url}
                      onChange={(e) => updateSubtitle(i, "url", e.target.value)}
                      className={inputClass()}
                    />
                    <button
                      type="button"
                      onClick={() => removeSubtitle(i)}
                      className="p-2 text-zinc-500 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-500 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            {progress && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Uploading {progress.phase}…</span>
                  <span>{progress.percent}%</span>
                </div>
                <div className="h-1.5 bg-[#272727] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-600 transition-all duration-150"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-[#272727]">
              <button
                type="button"
                onClick={() => {
                  setType(null);
                  setDirector({ id: null, name: "" });
                  setActors([]);
                  setFiles({
                    video: null,
                    poster: null,
                    trailer: null,
                    banner: null,
                  });
                }}
                disabled={submitting}
                className="text-xs text-zinc-400 hover:text-zinc-200"
              >
                ← Change type
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-sm font-medium rounded-full px-5 py-2 transition-colors"
              >
                {progress
                  ? `Uploading ${progress.phase}… ${progress.percent}%`
                  : submitting
                    ? "Saving…"
                    : "Save as draft"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function inputClass(hasError) {
  return `w-full bg-[#121212] border rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none ${
    hasError ? "border-red-700" : "border-[#272727] focus:border-red-600"
  }`;
}

const fileInputClass =
  "w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-[#272727] file:text-zinc-200 file:text-xs hover:file:bg-[#3f3f3f]";

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-xs text-zinc-400 mb-1.5">{label}</label>
      {children}
      {error && (
        <p className="text-xs text-red-500 mt-1">
          {Array.isArray(error) ? error[0] : error}
        </p>
      )}
    </div>
  );
}
