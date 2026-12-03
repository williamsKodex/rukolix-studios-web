"use client";

import { useState } from "react";
import {
  X,
  Film,
  Tv,
  Clapperboard,
  Plus,
  Trash2,
  Check,
  ChevronLeft,
} from "lucide-react";
import DirectorPicker from "@/Components/studio/DirectorPicker";
import ActorPicker from "@/Components/studio/ActorPicker";
import TaxonomyPicker from "@/Components/studio/TaxonomyPicker";
import { listGenres, listTags } from "@/lib/api/distributorTaxonomy";
import {
  MATURITY_RATINGS,
  RESOLUTIONS,
  AUDIO_QUALITIES,
} from "@/lib/constants/contentOptions";
import { createMovie } from "@/lib/api/distributorContent";
import { createSeries } from "@/lib/api/distributorSeries";
import { createReel } from "@/lib/api/distributorReels";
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
    label: "Drama",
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
  is_made_for_kids: false,
  distribution_type: "non_exclusive",
};

// The wizard itself, YouTube-style: numbered steps, one screen of
// related fields at a time, Back/Next between them. The underlying
// save sequence is unchanged from before (create the record, then
// upload video/trailer to it) -- this only restructures the UI. True
// "upload starts immediately in the background while you fill in the
// rest" (what YouTube actually does under the hood) would mean
// creating a draft record the moment a file is picked and uploading in
// parallel with the later steps; that's a bigger change to the
// create/upload sequencing than a UI reorganization, so it's
// deliberately not bundled in here.
const STEPS = [
  { key: "details", label: "Details" },
  { key: "media", label: "Media" },
  { key: "settings", label: "Settings" },
  { key: "review", label: "Review & publish" },
];

export default function UploadModal({ onClose, onCreated }) {
  const [type, setType] = useState(null);
  const [step, setStep] = useState(0);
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
  const canProceedFromDetails = form.title.trim().length > 0;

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

  function goNext() {
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 0));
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

  async function handlePublish() {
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

      if (files.poster) body.append("poster", files.poster);
      if (fields.banner && files.banner) body.append("banner", files.banner);

      subtitles
        .filter((s) => s.language && s.url)
        .forEach((s, i) => {
          body.append(`subtitles[${i}][language]`, s.language);
          body.append(`subtitles[${i}][url]`, s.url);
        });

      const created = await CREATE_FN[type](body);

      // Video/trailer go through the direct-to-provider upload session
      // flow now that we have a content id.
      if (fields.video && files.video) {
        await uploadAsset(type, created.id, "video", files.video);
      }
      if (fields.trailer && files.trailer) {
        await uploadAsset(type, created.id, "trailer", files.trailer);
      }

      onCreated?.(type, created);
      onClose();
    } catch (err) {
      setProgress(null);
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors || {});
        // Jump back to whichever step actually has the problem, so a
        // validation error from the backend isn't silently invisible
        // on the review screen.
        if (err.fieldErrors?.title) setStep(0);
      } else {
        setError(err?.message || "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function resetToTypeSelection() {
    setType(null);
    setStep(0);
    setForm(EMPTY_FORM);
    setDirector({ id: null, name: "" });
    setActors([]);
    setGenres([]);
    setTags([]);
    setSubtitles([]);
    setFiles({ video: null, poster: null, trailer: null, banner: null });
    setError(null);
    setFieldErrors({});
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
          <div className="p-5 space-y-5">
            {/* Step indicator */}
            <div className="flex items-center">
              {STEPS.map((s, i) => (
                <div
                  key={s.key}
                  className="flex items-center flex-1 last:flex-none"
                >
                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors ${
                        i < step
                          ? "bg-red-600 border-red-600 text-white"
                          : i === step
                            ? "border-red-600 text-red-500"
                            : "border-zinc-700 text-zinc-600"
                      }`}
                    >
                      {i < step ? <Check size={14} /> : i + 1}
                    </div>
                    <span
                      className={`text-[10px] whitespace-nowrap ${
                        i <= step ? "text-zinc-300" : "text-zinc-600"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-px mx-2 mb-4 transition-colors ${
                        i < step ? "bg-red-600" : "bg-zinc-700"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Step 1: Details */}
            {step === 0 && (
              <div className="space-y-5">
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
              </div>
            )}

            {/* Step 2: Media */}
            {step === 1 && (
              <div className="space-y-5">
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
                          onChange={(e) =>
                            updateSubtitle(i, "url", e.target.value)
                          }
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
              </div>
            )}

            {/* Step 3: Settings */}
            {step === 2 && (
              <div className="space-y-5">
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

                {fields.is_made_for_kids && (
                  <label className="flex items-center gap-2 text-sm text-zinc-300 w-fit">
                    <input
                      type="checkbox"
                      checked={form.is_made_for_kids}
                      onChange={update("is_made_for_kids")}
                    />
                    Made for kids
                  </label>
                )}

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
                        <div className="text-xs text-zinc-500 mt-0.5">
                          {d.hint}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Review & publish */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="bg-[#121212] border border-[#272727] rounded-xl divide-y divide-[#272727]">
                  <ReviewRow label="Title" value={form.title || "—"} />
                  <ReviewRow
                    label="Cast & crew"
                    value={
                      [director.name, ...actors.map((a) => a.name)]
                        .filter(Boolean)
                        .join(", ") || "—"
                    }
                  />
                  <ReviewRow
                    label="Genres"
                    value={genres.map((g) => g.name).join(", ") || "—"}
                  />
                  <ReviewRow
                    label="Tags"
                    value={tags.map((t) => t.name).join(", ") || "—"}
                  />
                  <ReviewRow
                    label="Video"
                    value={
                      files.video
                        ? files.video.name
                        : fields.video
                          ? "Not selected"
                          : "N/A"
                    }
                  />
                  <ReviewRow
                    label="Poster"
                    value={files.poster ? files.poster.name : "Not selected"}
                  />
                  <ReviewRow
                    label="Rating / Quality"
                    value={`${form.maturity_rating} · ${form.resolution} · ${form.audio_quality}`}
                  />
                  <ReviewRow
                    label="Distribution"
                    value={
                      DISTRIBUTION_TYPES.find(
                        (d) => d.value === form.distribution_type,
                      )?.label
                    }
                  />
                </div>
                <p className="text-xs text-zinc-500">
                  This saves as a draft. You&apos;ll submit it for review
                  separately from your content list.
                </p>
              </div>
            )}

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
                onClick={step === 0 ? resetToTypeSelection : goBack}
                disabled={submitting}
                className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 disabled:opacity-50"
              >
                <ChevronLeft size={14} />
                {step === 0 ? "Change type" : "Back"}
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={goNext}
                  disabled={step === 0 && !canProceedFromDetails}
                  className="bg-zinc-100 hover:bg-white disabled:opacity-40 text-black text-sm font-medium rounded-full px-5 py-2 transition-colors"
                >
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={submitting}
                  className="bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-sm font-medium rounded-full px-5 py-2 transition-colors"
                >
                  {progress
                    ? `Uploading ${progress.phase}… ${progress.percent}%`
                    : submitting
                      ? "Saving…"
                      : "Save as draft"}
                </button>
              )}
            </div>
          </div>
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

function ReviewRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-2.5">
      <span className="text-xs text-zinc-500 shrink-0">{label}</span>
      <span className="text-xs text-zinc-200 text-right">{value}</span>
    </div>
  );
}
