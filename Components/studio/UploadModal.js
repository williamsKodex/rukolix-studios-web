// "use client";

// import { useState } from "react";
// import {
//   X,
//   Film,
//   Tv,
//   Clapperboard,
//   Plus,
//   Trash2,
//   Check,
//   ChevronLeft,
// } from "lucide-react";
// import DirectorPicker from "@/Components/studio/DirectorPicker";
// import ActorPicker from "@/Components/studio/ActorPicker";
// import TaxonomyPicker from "@/Components/studio/TaxonomyPicker";
// import { listGenres, listTags } from "@/lib/api/distributorTaxonomy";
// import {
//   MATURITY_RATINGS,
//   RESOLUTIONS,
//   AUDIO_QUALITIES,
// } from "@/lib/constants/contentOptions";
// import { createMovie, updateMovie } from "@/lib/api/distributorContent";
// import { createSeries, updateSeries } from "@/lib/api/distributorSeries";
// import { createReel, updateReel } from "@/lib/api/distributorReels";
// import { useUploadManager } from "@/context/UploadManagerContext";
// import { ApiError } from "@/lib/api/client";

// const TYPES = [
//   {
//     value: "movie",
//     label: "Movie",
//     icon: Film,
//     description: "A single feature-length title with its own video file.",
//   },
//   {
//     value: "series",
//     label: "Series",
//     icon: Tv,
//     description:
//       "A show with seasons/episodes. Episodes are uploaded separately once the series exists.",
//   },
//   {
//     value: "reel",
//     label: "Drama",
//     icon: Clapperboard,
//     description: "Short-form vertical video.",
//   },
// ];

// const DISTRIBUTION_TYPES = [
//   {
//     value: "non_exclusive",
//     label: "Non-Exclusive",
//     hint: "Also available elsewhere. Lower revenue share.",
//   },
//   {
//     value: "exclusive",
//     label: "Exclusive",
//     hint: "Rukolix-only. Higher revenue share.",
//   },
// ];

// // Which base fields apply per type -- drives the generic form below.
// const FIELD_SETS = {
//   movie: {
//     title: true,
//     description: true,
//     release_year: true,
//     duration: true,
//     video: true,
//     trailer: true,
//     banner: true,
//     is_made_for_kids: true,
//     seasons: false,
//   },
//   series: {
//     title: true,
//     description: true,
//     release_year: true,
//     duration: false,
//     video: false,
//     trailer: true,
//     banner: true,
//     is_made_for_kids: true,
//     seasons: true,
//   },
//   reel: {
//     title: true,
//     description: true,
//     release_year: true,
//     duration: false,
//     video: true,
//     trailer: false,
//     banner: true,
//     is_made_for_kids: false,
//     seasons: true,
//   },
// };

// const CREATE_FN = {
//   movie: createMovie,
//   series: createSeries,
//   reel: createReel,
// };

// const UPDATE_FN = {
//   movie: updateMovie,
//   series: updateSeries,
//   reel: updateReel,
// };

// const EMPTY_FORM = {
//   title: "",
//   description: "",
//   release_year: "",
//   duration: "",
//   seasons: "",
//   language: "",
//   maturity_rating: "PG-13",
//   resolution: "HD",
//   audio_quality: "Stereo",
//   is_made_for_kids: false,
//   distribution_type: "non_exclusive",
// };

// // The wizard itself, YouTube-style: numbered steps, one screen of
// // related fields at a time, Back/Next between them. Also YouTube-style
// // under the hood now: picking a video or trailer file immediately
// // creates a draft record (if one doesn't exist yet) and hands the file
// // to the studio-wide upload manager (context/UploadManagerContext.js),
// // which uploads it in the background -- independent of this modal's
// // lifecycle. Closing the modal (X, backdrop, Escape, or navigating
// // away) no longer touches the transfer; it keeps running and shows up
// // in the floating UploadTray until it finishes. The remaining wizard
// // steps only collect metadata, saved with a single update call once
// // the draft exists (or a create call, for the rare case nobody ever
// // picked a video/trailer and Save as draft is the first save).
// const STEPS = [
//   { key: "details", label: "Details" },
//   { key: "media", label: "Media" },
//   { key: "settings", label: "Settings" },
//   { key: "review", label: "Review & publish" },
// ];

// export default function UploadModal({ onClose, onCreated }) {
//   const [type, setType] = useState(null);
//   const [step, setStep] = useState(0);
//   const [form, setForm] = useState(EMPTY_FORM);
//   const [files, setFiles] = useState({
//     video: null,
//     poster: null,
//     trailer: null,
//     banner: null,
//   });
//   const [director, setDirector] = useState({ id: null, name: "" });
//   const [actors, setActors] = useState([]);
//   const [genres, setGenres] = useState([]);
//   const [tags, setTags] = useState([]);
//   const [subtitles, setSubtitles] = useState([]);
//   // "file" (pick from disk) or "url" (paste a direct link) per field --
//   // video and trailer only; poster/banner stay file-only.
//   const [sourceMode, setSourceMode] = useState({ video: "file", trailer: "file" });
//   const [urlInputs, setUrlInputs] = useState({ video: "", trailer: "" });
//   const [urlSubmitting, setUrlSubmitting] = useState({ video: false, trailer: false });
//   const [error, setError] = useState(null);
//   const [fieldErrors, setFieldErrors] = useState({});
//   const [submitting, setSubmitting] = useState(false);
//   // Set the moment a draft is created (on first video/trailer pick, or
//   // on "Save as draft" if no file was ever picked). Once set, every
//   // further save is an update against this id rather than a new create.
//   const [contentId, setContentId] = useState(null);

//   const { jobs, startUpload, startUrlUpload, cancelJobsFor } = useUploadManager();

//   const fields = type ? FIELD_SETS[type] : null;
//   const canProceedFromDetails = form.title.trim().length > 0;

//   // Live status of this draft's video/trailer jobs, sourced from the
//   // shared manager rather than local state -- this is what lets the
//   // progress bar below keep working across a modal close/reopen. A
//   // field can have picked up more than one job over time (re-picking a
//   // file after canceling/failing), so take the most recently started
//   // one rather than whichever happens to be first in the array.
//   function latestJob(field) {
//     if (!contentId) return null;
//     return jobs
//       .filter((j) => j.contentType === type && j.contentId === contentId && j.field === field)
//       .sort((a, b) => b.startedAt - a.startedAt)[0] || null;
//   }
//   const videoJob = latestJob("video");
//   const trailerJob = latestJob("trailer");

//   function update(field) {
//     return (e) => {
//       const value =
//         e.target.type === "checkbox" ? e.target.checked : e.target.value;
//       setForm((f) => ({ ...f, [field]: value }));
//     };
//   }

//   function updateFile(field) {
//     return async (e) => {
//       const file = e.target.files?.[0] || null;
//       setFiles((f) => ({ ...f, [field]: file }));
//       if (!file) return;

//       // Poster/banner are small (<=10MB) and go up as a plain multipart
//       // field on the create/update call itself -- no background job.
//       if (field !== "video" && field !== "trailer") return;

//       await ensureDraftAndUpload(field, file);
//     };
//   }

//   /**
//    * The heart of the background-upload flow: called the instant a
//    * video/trailer file is chosen, not when the wizard is finished.
//    * Creates the draft record on first call (using whatever title/basic
//    * fields are already filled in -- title is guaranteed non-empty
//    * because step 0 won't let you past it without one), then hands the
//    * file straight to the upload manager so it starts transferring
//    * immediately and keeps going regardless of what happens to this
//    * modal afterwards.
//    */
//   async function ensureDraftAndUpload(field, file) {
//     const id = await ensureDraft(file.name);
//     if (!id) return;

//     // If a file was already uploading for this exact field (the user
//     // picked one file, then changed their mind and picked another),
//     // stop the stale transfer before starting the new one.
//     cancelJobsFor(type, id, field);
//     startUpload({ contentType: type, contentId: id, field, file, title: form.title || file.name });
//   }

//   /**
//    * Same idea as ensureDraftAndUpload(), for "paste a URL" instead of
//    * picking a local file. No bytes go through the browser at all --
//    * see startUrlUpload()/initiateUploadFromUrl() -- so there's no
//    * upload to cancel-and-restart the way there is for a re-picked
//    * file; a second submit for the same field just starts a second
//    * server-side fetch alongside whatever's already in flight.
//    */
//   async function ensureDraftAndUploadFromUrl(field, sourceUrl) {
//     const trimmed = sourceUrl.trim();
//     if (!trimmed) return;

//     setUrlSubmitting((s) => ({ ...s, [field]: true }));
//     try {
//       const id = await ensureDraft(trimmed);
//       if (!id) return;

//       startUrlUpload({
//         contentType: type,
//         contentId: id,
//         field,
//         sourceUrl: trimmed,
//         filename: trimmed.split("/").pop()?.split("?")[0] || trimmed,
//         title: form.title || trimmed,
//       });
//       setUrlInputs((u) => ({ ...u, [field]: "" }));
//     } finally {
//       setUrlSubmitting((s) => ({ ...s, [field]: false }));
//     }
//   }

//   /** Shared by both the file and URL paths above -- creates the draft record on first call, a no-op (returns the existing id) on every call after. */
//   async function ensureDraft(titleFallback) {
//     setError(null);
//     if (contentId) return contentId;

//     try {
//       const body = new FormData();
//       body.append("title", form.title.trim() || titleFallback.replace(/\.[^/.]+$/, ""));
//       if (fields.description && form.description) body.append("description", form.description);
//       if (fields.release_year && form.release_year) body.append("release_year", form.release_year);
//       body.append("maturity_rating", form.maturity_rating);
//       body.append("resolution", form.resolution);
//       body.append("audio_quality", form.audio_quality);
//       body.append("distribution_type", form.distribution_type);

//       const created = await CREATE_FN[type](body);
//       setContentId(created.id);
//       // Surface the draft in the content list right away, exactly like
//       // YouTube shows a new "Uploading" row the moment you pick a file
//       // -- not only once the whole wizard is finished.
//       onCreated?.(type, created);
//       return created.id;
//     } catch (err) {
//       setError(
//         err instanceof ApiError
//           ? err.message
//           : "Couldn't start the upload. Please try again.",
//       );
//       return null;
//     }
//   }

//   function addSubtitleRow() {
//     setSubtitles((s) => [...s, { language: "", url: "" }]);
//   }

//   function updateSubtitle(index, key, value) {
//     setSubtitles((s) =>
//       s.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
//     );
//   }

//   function removeSubtitle(index) {
//     setSubtitles((s) => s.filter((_, i) => i !== index));
//   }

//   function goNext() {
//     setStep((s) => Math.min(s + 1, STEPS.length - 1));
//   }

//   function goBack() {
//     setStep((s) => Math.max(s - 1, 0));
//   }

//   async function handlePublish() {
//     setError(null);
//     setFieldErrors({});
//     setSubmitting(true);

//     try {
//       const body = new FormData();

//       if (fields.title) body.append("title", form.title);
//       if (fields.description) body.append("description", form.description);
//       if (fields.release_year && form.release_year)
//         body.append("release_year", form.release_year);
//       if (fields.duration && form.duration)
//         body.append("duration", form.duration);
//       if (fields.seasons && form.seasons) body.append("seasons", form.seasons);
//       if (form.language) body.append("language", form.language);
//       body.append("maturity_rating", form.maturity_rating);
//       body.append("resolution", form.resolution);
//       body.append("audio_quality", form.audio_quality);
//       if (fields.is_made_for_kids)
//         body.append("is_made_for_kids", form.is_made_for_kids ? "1" : "0");
//       body.append("distribution_type", form.distribution_type);

//       if (director.id) {
//         body.append("director_id", director.id);
//       } else if (director.name?.trim()) {
//         body.append("director_name", director.name.trim());
//       }

//       actors.forEach((a) => {
//         if (a.id) {
//           body.append("actor_ids[]", a.id);
//         } else if (a.name?.trim()) {
//           body.append("actor_names[]", a.name.trim());
//         }
//       });

//       genres.forEach((g) => body.append("genre_ids[]", g.id));
//       tags.forEach((t) => body.append("tag_ids[]", t.id));

//       if (files.poster) body.append("poster", files.poster);
//       if (fields.banner && files.banner) body.append("banner", files.banner);

//       subtitles
//         .filter((s) => s.language && s.url)
//         .forEach((s, i) => {
//           body.append(`subtitles[${i}][language]`, s.language);
//           body.append(`subtitles[${i}][url]`, s.url);
//         });

//       // Video/trailer are NOT sent here -- they were already handed to
//       // the background upload manager the moment they were picked (see
//       // ensureDraftAndUpload), and may still be transferring right now.
//       // This call only ever needs to persist metadata.
//       const saved = contentId
//         ? await UPDATE_FN[type](contentId, body)
//         : await CREATE_FN[type](body);

//       if (!contentId) setContentId(saved.id);
//       onCreated?.(type, saved);
//       onClose();
//     } catch (err) {
//       if (err instanceof ApiError) {
//         setError(err.message);
//         setFieldErrors(err.fieldErrors || {});
//         // Jump back to whichever step actually has the problem, so a
//         // validation error from the backend isn't silently invisible
//         // on the review screen.
//         if (err.fieldErrors?.title) setStep(0);
//       } else {
//         setError(err?.message || "Something went wrong. Please try again.");
//       }
//     } finally {
//       setSubmitting(false);
//     }
//   }

//   function resetToTypeSelection() {
//     setType(null);
//     setStep(0);
//     setForm(EMPTY_FORM);
//     setDirector({ id: null, name: "" });
//     setActors([]);
//     setGenres([]);
//     setTags([]);
//     setSubtitles([]);
//     setFiles({ video: null, poster: null, trailer: null, banner: null });
//     setError(null);
//     setFieldErrors({});
//   }

//   return (
//     <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
//       {/*
//         Closing is always allowed now, mid-upload or not -- there's
//         nothing left to lose. Video/trailer transfers live in the
//         upload manager (context/UploadManagerContext.js), not in this
//         component's state, so unmounting this modal doesn't touch them;
//         they keep running and stay visible in the floating tray. The
//         only thing "submitting" still gates is the brief metadata
//         save call itself, which is short enough not to need a guard.
//       */}
//       <div className="absolute inset-0 bg-black/70" onClick={onClose} />

//       <div className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#181818] border border-[#272727] rounded-2xl">
//         <div className="sticky top-0 bg-[#181818] border-b border-[#272727] px-5 py-4 flex items-center justify-between z-10">
//           <h2 className="text-sm font-semibold text-zinc-100">
//             {type
//               ? `Upload ${TYPES.find((t) => t.value === type).label}`
//               : "What are you uploading?"}
//           </h2>
//           <button
//             onClick={onClose}
//             className="p-1.5 hover:bg-[#272727] rounded-full text-zinc-400"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         {!type ? (
//           <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
//             {TYPES.map((t) => (
//               <button
//                 key={t.value}
//                 onClick={() => setType(t.value)}
//                 className="text-left border border-[#272727] hover:border-red-600 hover:bg-red-600/5 rounded-xl p-4 transition-colors"
//               >
//                 <t.icon size={22} className="text-red-500 mb-2" />
//                 <div className="text-sm font-medium text-zinc-100">
//                   {t.label}
//                 </div>
//                 <div className="text-xs text-zinc-500 mt-1">
//                   {t.description}
//                 </div>
//               </button>
//             ))}
//           </div>
//         ) : (
//           <div className="p-5 space-y-5">
//             {/* Step indicator */}
//             <div className="flex items-center">
//               {STEPS.map((s, i) => (
//                 <div
//                   key={s.key}
//                   className="flex items-center flex-1 last:flex-none"
//                 >
//                   <div className="flex flex-col items-center gap-1.5 shrink-0">
//                     <div
//                       className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors ${
//                         i < step
//                           ? "bg-red-600 border-red-600 text-white"
//                           : i === step
//                             ? "border-red-600 text-red-500"
//                             : "border-zinc-700 text-zinc-600"
//                       }`}
//                     >
//                       {i < step ? <Check size={14} /> : i + 1}
//                     </div>
//                     <span
//                       className={`text-[10px] whitespace-nowrap ${
//                         i <= step ? "text-zinc-300" : "text-zinc-600"
//                       }`}
//                     >
//                       {s.label}
//                     </span>
//                   </div>
//                   {i < STEPS.length - 1 && (
//                     <div
//                       className={`flex-1 h-px mx-2 mb-4 transition-colors ${
//                         i < step ? "bg-red-600" : "bg-zinc-700"
//                       }`}
//                     />
//                   )}
//                 </div>
//               ))}
//             </div>

//             {/* Step 1: Details */}
//             {step === 0 && (
//               <div className="space-y-5">
//                 {fields.title && (
//                   <Field label="Title" error={fieldErrors.title}>
//                     <input
//                       required
//                       value={form.title}
//                       onChange={update("title")}
//                       className={inputClass(fieldErrors.title)}
//                     />
//                   </Field>
//                 )}

//                 {fields.description && (
//                   <Field label="Description">
//                     <textarea
//                       value={form.description}
//                       onChange={update("description")}
//                       rows={3}
//                       className={inputClass()}
//                     />
//                   </Field>
//                 )}

//                 <div className="grid grid-cols-2 gap-4">
//                   {fields.release_year && (
//                     <Field label="Release year">
//                       <input
//                         type="number"
//                         value={form.release_year}
//                         onChange={update("release_year")}
//                         placeholder="2026"
//                         className={inputClass()}
//                       />
//                     </Field>
//                   )}
//                   {fields.duration && (
//                     <Field label="Duration (minutes)">
//                       <input
//                         type="number"
//                         value={form.duration}
//                         onChange={update("duration")}
//                         className={inputClass()}
//                       />
//                     </Field>
//                   )}
//                   {fields.seasons && (
//                     <Field label="Seasons">
//                       <input
//                         type="number"
//                         min="1"
//                         value={form.seasons}
//                         onChange={update("seasons")}
//                         className={inputClass()}
//                       />
//                     </Field>
//                   )}
//                 </div>

//                 <div className="grid grid-cols-2 gap-4">
//                   <Field label="Director">
//                     <DirectorPicker value={director} onChange={setDirector} />
//                   </Field>
//                   <Field label="Language">
//                     <input
//                       value={form.language}
//                       onChange={update("language")}
//                       placeholder="English"
//                       className={inputClass()}
//                     />
//                   </Field>
//                 </div>

//                 <Field label="Cast">
//                   <ActorPicker value={actors} onChange={setActors} />
//                 </Field>

//                 <div className="grid grid-cols-2 gap-4">
//                   <TaxonomyPicker
//                     label="Genres"
//                     fetchOptions={listGenres}
//                     selected={genres}
//                     onChange={setGenres}
//                   />
//                   <TaxonomyPicker
//                     label="Tags"
//                     fetchOptions={listTags}
//                     selected={tags}
//                     onChange={setTags}
//                   />
//                 </div>
//               </div>
//             )}

//             {/* Step 2: Media */}
//             {step === 1 && (
//               <div className="space-y-5">
//                 <div className="grid grid-cols-2 gap-4">
//                   {fields.video && (
//                     <SourceField
//                       label={
//                         type === "reel"
//                           ? "Video (required to publish)"
//                           : "Video file"
//                       }
//                       field="video"
//                       error={fieldErrors.video}
//                       file={files.video}
//                       sourceMode={sourceMode.video}
//                       onModeChange={(mode) => setSourceMode((s) => ({ ...s, video: mode }))}
//                       urlValue={urlInputs.video}
//                       onUrlChange={(v) => setUrlInputs((u) => ({ ...u, video: v }))}
//                       onUrlSubmit={() => ensureDraftAndUploadFromUrl("video", urlInputs.video)}
//                       urlSubmitting={urlSubmitting.video}
//                       onFileChange={updateFile("video")}
//                     />
//                   )}
//                   <Field label="Poster image">
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={updateFile("poster")}
//                       className={fileInputClass}
//                     />
//                   </Field>
//                   {fields.trailer && (
//                     <SourceField
//                       label="Trailer (optional)"
//                       field="trailer"
//                       file={files.trailer}
//                       sourceMode={sourceMode.trailer}
//                       onModeChange={(mode) => setSourceMode((s) => ({ ...s, trailer: mode }))}
//                       urlValue={urlInputs.trailer}
//                       onUrlChange={(v) => setUrlInputs((u) => ({ ...u, trailer: v }))}
//                       onUrlSubmit={() => ensureDraftAndUploadFromUrl("trailer", urlInputs.trailer)}
//                       urlSubmitting={urlSubmitting.trailer}
//                       onFileChange={updateFile("trailer")}
//                     />
//                   )}
//                   {fields.banner && (
//                     <Field label="Banner image (optional)">
//                       <input
//                         type="file"
//                         accept="image/*"
//                         onChange={updateFile("banner")}
//                         className={fileInputClass}
//                       />
//                     </Field>
//                   )}
//                 </div>

//                 <div>
//                   <div className="flex items-center justify-between mb-2">
//                     <label className="text-xs text-zinc-400">Subtitles</label>
//                     <button
//                       type="button"
//                       onClick={addSubtitleRow}
//                       className="flex items-center gap-1 text-xs text-red-500 hover:text-red-400"
//                     >
//                       <Plus size={14} /> Add language
//                     </button>
//                   </div>
//                   <div className="space-y-2">
//                     {subtitles.map((row, i) => (
//                       <div key={i} className="flex gap-2">
//                         <input
//                           placeholder="en"
//                           value={row.language}
//                           onChange={(e) =>
//                             updateSubtitle(i, "language", e.target.value)
//                           }
//                           className={`${inputClass()} w-20`}
//                         />
//                         <input
//                           placeholder="https://…/subtitles.vtt"
//                           value={row.url}
//                           onChange={(e) =>
//                             updateSubtitle(i, "url", e.target.value)
//                           }
//                           className={inputClass()}
//                         />
//                         <button
//                           type="button"
//                           onClick={() => removeSubtitle(i)}
//                           className="p-2 text-zinc-500 hover:text-red-500"
//                         >
//                           <Trash2 size={16} />
//                         </button>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Step 3: Settings */}
//             {step === 2 && (
//               <div className="space-y-5">
//                 <div className="grid grid-cols-3 gap-4">
//                   <Field label="Maturity rating">
//                     <select
//                       value={form.maturity_rating}
//                       onChange={update("maturity_rating")}
//                       className={inputClass()}
//                     >
//                       {MATURITY_RATINGS.map((group) => (
//                         <optgroup key={group.group} label={group.group}>
//                           {group.options.map((r) => (
//                             <option key={r} value={r}>
//                               {r}
//                             </option>
//                           ))}
//                         </optgroup>
//                       ))}
//                     </select>
//                   </Field>
//                   <Field label="Resolution">
//                     <select
//                       value={form.resolution}
//                       onChange={update("resolution")}
//                       className={inputClass()}
//                     >
//                       {RESOLUTIONS.map((r) => (
//                         <option key={r.value} value={r.value}>
//                           {r.label}
//                         </option>
//                       ))}
//                     </select>
//                   </Field>
//                   <Field label="Audio quality">
//                     <select
//                       value={form.audio_quality}
//                       onChange={update("audio_quality")}
//                       className={inputClass()}
//                     >
//                       {AUDIO_QUALITIES.map((a) => (
//                         <option key={a.value} value={a.value}>
//                           {a.label}
//                         </option>
//                       ))}
//                     </select>
//                   </Field>
//                 </div>

//                 {fields.is_made_for_kids && (
//                   <label className="flex items-center gap-2 text-sm text-zinc-300 w-fit">
//                     <input
//                       type="checkbox"
//                       checked={form.is_made_for_kids}
//                       onChange={update("is_made_for_kids")}
//                     />
//                     Made for kids
//                   </label>
//                 )}

//                 <div>
//                   <label className="block text-xs text-zinc-400 mb-1.5">
//                     Distribution method
//                   </label>
//                   <div className="grid grid-cols-2 gap-3">
//                     {DISTRIBUTION_TYPES.map((d) => (
//                       <button
//                         type="button"
//                         key={d.value}
//                         onClick={() =>
//                           setForm((f) => ({ ...f, distribution_type: d.value }))
//                         }
//                         className={`text-left rounded-lg border p-3 transition-colors ${
//                           form.distribution_type === d.value
//                             ? "border-red-600 bg-red-600/10"
//                             : "border-[#272727] hover:border-[#3f3f3f]"
//                         }`}
//                       >
//                         <div className="text-sm font-medium text-zinc-100">
//                           {d.label}
//                         </div>
//                         <div className="text-xs text-zinc-500 mt-0.5">
//                           {d.hint}
//                         </div>
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Step 4: Review & publish */}
//             {step === 3 && (
//               <div className="space-y-4">
//                 <div className="bg-[#121212] border border-[#272727] rounded-xl divide-y divide-[#272727]">
//                   <ReviewRow label="Title" value={form.title || "—"} />
//                   <ReviewRow
//                     label="Cast & crew"
//                     value={
//                       [director.name, ...actors.map((a) => a.name)]
//                         .filter(Boolean)
//                         .join(", ") || "—"
//                     }
//                   />
//                   <ReviewRow
//                     label="Genres"
//                     value={genres.map((g) => g.name).join(", ") || "—"}
//                   />
//                   <ReviewRow
//                     label="Tags"
//                     value={tags.map((t) => t.name).join(", ") || "—"}
//                   />
//                   <ReviewRow
//                     label="Video"
//                     value={
//                       files.video
//                         ? `${files.video.name}${
//                             videoJob?.status === "uploading"
//                               ? ` (uploading ${videoJob.percent}%)`
//                               : videoJob?.status === "done"
//                                 ? " (uploaded)"
//                                 : videoJob?.status === "error"
//                                   ? " (failed — re-select to retry)"
//                                   : ""
//                           }`
//                         : videoJob
//                           ? `${videoJob.filename}${
//                               videoJob.status === "processing"
//                                 ? " (fetching/processing on the server)"
//                                 : videoJob.status === "done"
//                                   ? " (uploaded)"
//                                   : videoJob.status === "error"
//                                     ? " (failed — try the URL again)"
//                                     : " (starting fetch…)"
//                             }`
//                           : fields.video
//                             ? "Not selected"
//                             : "N/A"
//                     }
//                   />
//                   <ReviewRow
//                     label="Poster"
//                     value={files.poster ? files.poster.name : "Not selected"}
//                   />
//                   <ReviewRow
//                     label="Rating / Quality"
//                     value={`${form.maturity_rating} · ${form.resolution} · ${form.audio_quality}`}
//                   />
//                   <ReviewRow
//                     label="Distribution"
//                     value={
//                       DISTRIBUTION_TYPES.find(
//                         (d) => d.value === form.distribution_type,
//                       )?.label
//                     }
//                   />
//                 </div>
//                 <p className="text-xs text-zinc-500">
//                   This saves as a draft. You&apos;ll submit it for review
//                   separately from your content list.
//                 </p>
//               </div>
//             )}

//             {error && (
//               <p className="text-sm text-red-500 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
//                 {error}
//               </p>
//             )}

//             <UploadProgressBar label="video" job={videoJob} />
//             <UploadProgressBar label="trailer" job={trailerJob} />

//             {(videoJob?.status === "uploading" ||
//               videoJob?.status === "processing" ||
//               trailerJob?.status === "uploading" ||
//               trailerJob?.status === "processing") && (
//               <p className="text-xs text-zinc-500 -mt-2">
//                 Uploading in the background — you can close this window and it&apos;ll
//                 keep going. Check the upload tray in the corner any time.
//               </p>
//             )}

//             <div className="flex items-center justify-between pt-2 border-t border-[#272727]">
//               <button
//                 type="button"
//                 onClick={step === 0 ? resetToTypeSelection : goBack}
//                 disabled={submitting}
//                 className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 disabled:opacity-50"
//               >
//                 <ChevronLeft size={14} />
//                 {step === 0 ? "Change type" : "Back"}
//               </button>

//               {step < STEPS.length - 1 ? (
//                 <button
//                   type="button"
//                   onClick={goNext}
//                   disabled={step === 0 && !canProceedFromDetails}
//                   className="bg-zinc-100 hover:bg-white disabled:opacity-40 text-black text-sm font-medium rounded-full px-5 py-2 transition-colors"
//                 >
//                   Next
//                 </button>
//               ) : (
//                 <button
//                   type="button"
//                   onClick={handlePublish}
//                   disabled={submitting}
//                   className="bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-sm font-medium rounded-full px-5 py-2 transition-colors"
//                 >
//                   {submitting ? "Saving…" : "Save as draft"}
//                 </button>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// function inputClass(hasError) {
//   return `w-full bg-[#121212] border rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none ${
//     hasError ? "border-red-700" : "border-[#272727] focus:border-red-600"
//   }`;
// }

// const fileInputClass =
//   "w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-[#272727] file:text-zinc-200 file:text-xs hover:file:bg-[#3f3f3f]";

// function Field({ label, error, children }) {
//   return (
//     <div>
//       <label className="block text-xs text-zinc-400 mb-1.5">{label}</label>
//       {children}
//       {error && (
//         <p className="text-xs text-red-500 mt-1">
//           {Array.isArray(error) ? error[0] : error}
//         </p>
//       )}
//     </div>
//   );
// }

// /**
//  * Video/trailer source picker: a local file (the original flow,
//  * background-uploaded the moment it's chosen -- see
//  * ensureDraftAndUpload in the parent) or a pasted URL (fetched by the
//  * provider/a queued job server-side -- see ensureDraftAndUploadFromUrl
//  * and lib/api/distributorUploads.js). Google Drive's normal "share"
//  * link will NOT work here -- it's an HTML page, not the file itself;
//  * this needs a direct-download link (Dropbox, WeTransfer, a CDN URL,
//  * or a Drive link specifically exported for direct download).
//  */
// function SourceField({
//   label,
//   field,
//   error,
//   file,
//   sourceMode,
//   onModeChange,
//   urlValue,
//   onUrlChange,
//   onUrlSubmit,
//   urlSubmitting,
//   onFileChange,
// }) {
//   return (
//     <Field label={label} error={error}>
//       <div className="flex items-center gap-1 mb-2">
//         <button
//           type="button"
//           onClick={() => onModeChange("file")}
//           className={`text-[11px] px-2.5 py-1 rounded-full transition-colors ${
//             sourceMode === "file"
//               ? "bg-zinc-100 text-black"
//               : "bg-[#272727] text-zinc-400 hover:text-zinc-200"
//           }`}
//         >
//           Upload file
//         </button>
//         <button
//           type="button"
//           onClick={() => onModeChange("url")}
//           className={`text-[11px] px-2.5 py-1 rounded-full transition-colors ${
//             sourceMode === "url"
//               ? "bg-zinc-100 text-black"
//               : "bg-[#272727] text-zinc-400 hover:text-zinc-200"
//           }`}
//         >
//           Paste a URL
//         </button>
//       </div>

//       {sourceMode === "file" ? (
//         <input type="file" accept="video/*" onChange={onFileChange} className={fileInputClass} />
//       ) : (
//         <div className="space-y-1.5">
//           <div className="flex gap-1.5">
//             <input
//               type="url"
//               value={urlValue}
//               onChange={(e) => onUrlChange(e.target.value)}
//               placeholder="https://... (a direct download link)"
//               className="flex-1 bg-[#0f0f0f] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-zinc-600 outline-none"
//             />
//             <button
//               type="button"
//               onClick={onUrlSubmit}
//               disabled={!urlValue.trim() || urlSubmitting}
//               className="shrink-0 bg-[#272727] hover:bg-[#3f3f3f] disabled:opacity-40 text-zinc-200 text-xs rounded-lg px-3 py-1.5 transition-colors"
//             >
//               {urlSubmitting ? "Starting…" : "Fetch"}
//             </button>
//           </div>
//           <p className="text-[11px] text-zinc-600">
//             Needs a direct download link (Dropbox, WeTransfer, a CDN URL). A regular Google
//             Drive share link won&apos;t work -- export it as a direct-download link first.
//           </p>
//         </div>
//       )}

//       {file && sourceMode === "file" && (
//         <p className="text-[11px] text-zinc-500 mt-1 truncate">{file.name}</p>
//       )}
//     </Field>
//   );
// }

// /** Reflects a job from the shared upload manager -- same data the floating tray reads, so the numbers always agree. */
// function UploadProgressBar({ label, job }) {
//   if (!job || job.status === "canceled") return null;

//   if (job.status === "error") {
//     return (
//       <p className="text-xs text-red-500 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
//         {label === "video" ? "Video" : "Trailer"} upload failed: {job.error}. Use Retry in the
//         upload tray (bottom-right) to pick up where it left off.
//       </p>
//     );
//   }

//   if (job.status === "done") {
//     return (
//       <p className="text-xs text-emerald-500">
//         {label === "video" ? "Video" : "Trailer"} uploaded.
//       </p>
//     );
//   }

//   if (job.status === "processing") {
//     return (
//       <p className="text-xs text-amber-500">
//         {label === "video" ? "Video" : "Trailer"} is being fetched/processed on the server —
//         this will keep going even if you close this window.
//       </p>
//     );
//   }

//   if (job.mode === "url") {
//     return <p className="text-xs text-zinc-400">Starting fetch for {label}…</p>;
//   }

//   return (
//     <div className="space-y-1.5">
//       <div className="flex justify-between text-xs text-zinc-400">
//         <span>Uploading {label}…</span>
//         <span>{job.percent}%</span>
//       </div>
//       <div className="h-1.5 bg-[#272727] rounded-full overflow-hidden">
//         <div
//           className="h-full bg-red-600 transition-all duration-150"
//           style={{ width: `${job.percent}%` }}
//         />
//       </div>
//       {job.note && <p className="text-xs text-amber-500">{job.note}</p>}
//     </div>
//   );
// }

// function ReviewRow({ label, value }) {
//   return (
//     <div className="flex items-start justify-between gap-4 px-4 py-2.5">
//       <span className="text-xs text-zinc-500 shrink-0">{label}</span>
//       <span className="text-xs text-zinc-200 text-right">{value}</span>
//     </div>
//   );
// }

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
import { createMovie, updateMovie } from "@/lib/api/distributorContent";
import { createSeries, updateSeries } from "@/lib/api/distributorSeries";
import { createReel, updateReel } from "@/lib/api/distributorReels";
import { useUploadManager } from "@/context/UploadManagerContext";
// import { resolveSourceUrl } from "@/lib/uploads/resolveSourceUrl";
import { ApiError } from "@/lib/api/client";
import { resolveSourceUrl } from "@/utils/googleDrive";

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

const UPDATE_FN = {
  movie: updateMovie,
  series: updateSeries,
  reel: updateReel,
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
// related fields at a time, Back/Next between them. Also YouTube-style
// under the hood now: picking a video or trailer file immediately
// creates a draft record (if one doesn't exist yet) and hands the file
// to the studio-wide upload manager (context/UploadManagerContext.js),
// which uploads it in the background -- independent of this modal's
// lifecycle. Closing the modal (X, backdrop, Escape, or navigating
// away) no longer touches the transfer; it keeps running and shows up
// in the floating UploadTray until it finishes. The remaining wizard
// steps only collect metadata, saved with a single update call once
// the draft exists (or a create call, for the rare case nobody ever
// picked a video/trailer and Save as draft is the first save).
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
  // "file" (pick from disk) or "url" (paste a direct link) per field --
  // video and trailer only; poster/banner stay file-only.
  const [sourceMode, setSourceMode] = useState({
    video: "file",
    trailer: "file",
  });
  const [urlInputs, setUrlInputs] = useState({ video: "", trailer: "" });
  const [urlSubmitting, setUrlSubmitting] = useState({
    video: false,
    trailer: false,
  });
  const [urlErrors, setUrlErrors] = useState({ video: null, trailer: null });
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  // Set the moment a draft is created (on first video/trailer pick, or
  // on "Save as draft" if no file was ever picked). Once set, every
  // further save is an update against this id rather than a new create.
  const [contentId, setContentId] = useState(null);

  const { jobs, startUpload, startUrlUpload, cancelJobsFor } =
    useUploadManager();

  const fields = type ? FIELD_SETS[type] : null;
  const canProceedFromDetails = form.title.trim().length > 0;

  // Live status of this draft's video/trailer jobs, sourced from the
  // shared manager rather than local state -- this is what lets the
  // progress bar below keep working across a modal close/reopen. A
  // field can have picked up more than one job over time (re-picking a
  // file after canceling/failing), so take the most recently started
  // one rather than whichever happens to be first in the array.
  function latestJob(field) {
    if (!contentId) return null;
    return (
      jobs
        .filter(
          (j) =>
            j.contentType === type &&
            j.contentId === contentId &&
            j.field === field,
        )
        .sort((a, b) => b.startedAt - a.startedAt)[0] || null
    );
  }
  const videoJob = latestJob("video");
  const trailerJob = latestJob("trailer");

  function update(field) {
    return (e) => {
      const value =
        e.target.type === "checkbox" ? e.target.checked : e.target.value;
      setForm((f) => ({ ...f, [field]: value }));
    };
  }

  function updateFile(field) {
    return async (e) => {
      const file = e.target.files?.[0] || null;
      setFiles((f) => ({ ...f, [field]: file }));
      if (!file) return;

      // Poster/banner are small (<=10MB) and go up as a plain multipart
      // field on the create/update call itself -- no background job.
      if (field !== "video" && field !== "trailer") return;

      await ensureDraftAndUpload(field, file);
    };
  }

  /**
   * The heart of the background-upload flow: called the instant a
   * video/trailer file is chosen, not when the wizard is finished.
   * Creates the draft record on first call (using whatever title/basic
   * fields are already filled in -- title is guaranteed non-empty
   * because step 0 won't let you past it without one), then hands the
   * file straight to the upload manager so it starts transferring
   * immediately and keeps going regardless of what happens to this
   * modal afterwards.
   */
  async function ensureDraftAndUpload(field, file) {
    const id = await ensureDraft(file.name);
    if (!id) return;

    // If a file was already uploading for this exact field (the user
    // picked one file, then changed their mind and picked another),
    // stop the stale transfer before starting the new one.
    cancelJobsFor(type, id, field);
    startUpload({
      contentType: type,
      contentId: id,
      field,
      file,
      title: form.title || file.name,
    });
  }

  /**
   * Same idea as ensureDraftAndUpload(), for "paste a URL" instead of
   * picking a local file. No bytes go through the browser at all --
   * see startUrlUpload()/initiateUploadFromUrl() -- so there's no
   * upload to cancel-and-restart the way there is for a re-picked
   * file; a second submit for the same field just starts a second
   * server-side fetch alongside whatever's already in flight.
   */
  async function ensureDraftAndUploadFromUrl(field, sourceUrl) {
    const trimmed = sourceUrl.trim();
    if (!trimmed) return;

    setUrlErrors((e) => ({ ...e, [field]: null }));

    // Converts a Google Drive share link into a direct-download URL;
    // anything else (Dropbox, a CDN link, etc.) passes through
    // unchanged. Must happen before the backend ever sees this --
    // a raw drive.google.com link is rejected server-side precisely
    // because it's a share PAGE, not the file itself.
    const resolved = resolveSourceUrl(trimmed);
    if (resolved.error) {
      setUrlErrors((e) => ({ ...e, [field]: resolved.error }));
      return;
    }

    setUrlSubmitting((s) => ({ ...s, [field]: true }));
    try {
      const id = await ensureDraft(resolved.filename);
      if (!id) return;

      startUrlUpload({
        contentType: type,
        contentId: id,
        field,
        sourceUrl: resolved.url,
        filename: resolved.filename,
        title: form.title || resolved.filename,
      });
      setUrlInputs((u) => ({ ...u, [field]: "" }));
    } finally {
      setUrlSubmitting((s) => ({ ...s, [field]: false }));
    }
  }

  /** Shared by both the file and URL paths above -- creates the draft record on first call, a no-op (returns the existing id) on every call after. */
  async function ensureDraft(titleFallback) {
    setError(null);
    if (contentId) return contentId;

    try {
      const body = new FormData();
      body.append(
        "title",
        form.title.trim() || titleFallback.replace(/\.[^/.]+$/, ""),
      );
      if (fields.description && form.description)
        body.append("description", form.description);
      if (fields.release_year && form.release_year)
        body.append("release_year", form.release_year);
      body.append("maturity_rating", form.maturity_rating);
      body.append("resolution", form.resolution);
      body.append("audio_quality", form.audio_quality);
      body.append("distribution_type", form.distribution_type);

      const created = await CREATE_FN[type](body);
      setContentId(created.id);
      // Surface the draft in the content list right away, exactly like
      // YouTube shows a new "Uploading" row the moment you pick a file
      // -- not only once the whole wizard is finished.
      onCreated?.(type, created);
      return created.id;
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Couldn't start the upload. Please try again.",
      );
      return null;
    }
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

      // Video/trailer are NOT sent here -- they were already handed to
      // the background upload manager the moment they were picked (see
      // ensureDraftAndUpload), and may still be transferring right now.
      // This call only ever needs to persist metadata.
      const saved = contentId
        ? await UPDATE_FN[type](contentId, body)
        : await CREATE_FN[type](body);

      if (!contentId) setContentId(saved.id);
      onCreated?.(type, saved);
      onClose();
    } catch (err) {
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
      {/*
        Closing is always allowed now, mid-upload or not -- there's
        nothing left to lose. Video/trailer transfers live in the
        upload manager (context/UploadManagerContext.js), not in this
        component's state, so unmounting this modal doesn't touch them;
        they keep running and stay visible in the floating tray. The
        only thing "submitting" still gates is the brief metadata
        save call itself, which is short enough not to need a guard.
      */}
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />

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
                    <SourceField
                      label={
                        type === "reel"
                          ? "Video (required to publish)"
                          : "Video file"
                      }
                      field="video"
                      error={fieldErrors.video}
                      file={files.video}
                      sourceMode={sourceMode.video}
                      onModeChange={(mode) =>
                        setSourceMode((s) => ({ ...s, video: mode }))
                      }
                      urlValue={urlInputs.video}
                      onUrlChange={(v) =>
                        setUrlInputs((u) => ({ ...u, video: v }))
                      }
                      onUrlSubmit={() =>
                        ensureDraftAndUploadFromUrl("video", urlInputs.video)
                      }
                      urlSubmitting={urlSubmitting.video}
                      urlError={urlErrors.video}
                      onFileChange={updateFile("video")}
                    />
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
                    <SourceField
                      label="Trailer (optional)"
                      field="trailer"
                      file={files.trailer}
                      sourceMode={sourceMode.trailer}
                      onModeChange={(mode) =>
                        setSourceMode((s) => ({ ...s, trailer: mode }))
                      }
                      urlValue={urlInputs.trailer}
                      onUrlChange={(v) =>
                        setUrlInputs((u) => ({ ...u, trailer: v }))
                      }
                      onUrlSubmit={() =>
                        ensureDraftAndUploadFromUrl(
                          "trailer",
                          urlInputs.trailer,
                        )
                      }
                      urlSubmitting={urlSubmitting.trailer}
                      urlError={urlErrors.trailer}
                      onFileChange={updateFile("trailer")}
                    />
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
                        ? `${files.video.name}${
                            videoJob?.status === "uploading"
                              ? ` (uploading ${videoJob.percent}%)`
                              : videoJob?.status === "done"
                                ? " (uploaded)"
                                : videoJob?.status === "error"
                                  ? " (failed — re-select to retry)"
                                  : ""
                          }`
                        : videoJob
                          ? `${videoJob.filename}${
                              videoJob.status === "processing"
                                ? " (fetching/processing on the server)"
                                : videoJob.status === "done"
                                  ? " (uploaded)"
                                  : videoJob.status === "error"
                                    ? " (failed — try the URL again)"
                                    : " (starting fetch…)"
                            }`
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

            <UploadProgressBar label="video" job={videoJob} />
            <UploadProgressBar label="trailer" job={trailerJob} />

            {(videoJob?.status === "uploading" ||
              videoJob?.status === "processing" ||
              trailerJob?.status === "uploading" ||
              trailerJob?.status === "processing") && (
              <p className="text-xs text-zinc-500 -mt-2">
                Uploading in the background — you can close this window and
                it&apos;ll keep going. Check the upload tray in the corner any
                time.
              </p>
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
                  {submitting ? "Saving…" : "Save as draft"}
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

/**
 * Video/trailer source picker: a local file (the original flow,
 * background-uploaded the moment it's chosen -- see
 * ensureDraftAndUpload in the parent) or a pasted URL (resolved by
 * resolveSourceUrl -- a Google Drive share link becomes a direct
 * googleapis.com download URL there -- then fetched by the provider/a
 * queued job server-side; see ensureDraftAndUploadFromUrl and
 * lib/api/distributorUploads.js). A YouTube/Vimeo watch page still
 * won't work -- unlike Drive, there's no direct file URL to resolve it
 * to at all, since those platforms don't expose one.
 */
function SourceField({
  label,
  field,
  error,
  file,
  sourceMode,
  onModeChange,
  urlValue,
  onUrlChange,
  onUrlSubmit,
  urlSubmitting,
  urlError,
  onFileChange,
}) {
  return (
    <Field label={label} error={error}>
      <div className="flex items-center gap-1 mb-2">
        <button
          type="button"
          onClick={() => onModeChange("file")}
          className={`text-[11px] px-2.5 py-1 rounded-full transition-colors ${
            sourceMode === "file"
              ? "bg-zinc-100 text-black"
              : "bg-[#272727] text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Upload file
        </button>
        <button
          type="button"
          onClick={() => onModeChange("url")}
          className={`text-[11px] px-2.5 py-1 rounded-full transition-colors ${
            sourceMode === "url"
              ? "bg-zinc-100 text-black"
              : "bg-[#272727] text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Paste a URL
        </button>
      </div>

      {sourceMode === "file" ? (
        <input
          type="file"
          accept="video/*"
          onChange={onFileChange}
          className={fileInputClass}
        />
      ) : (
        <div className="space-y-1.5">
          <div className="flex gap-1.5">
            <input
              type="url"
              value={urlValue}
              onChange={(e) => onUrlChange(e.target.value)}
              placeholder="https://... (Google Drive, Dropbox, a direct download link)"
              className="flex-1 bg-[#0f0f0f] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-zinc-600 outline-none"
            />
            <button
              type="button"
              onClick={onUrlSubmit}
              disabled={!urlValue.trim() || urlSubmitting}
              className="shrink-0 bg-[#272727] hover:bg-[#3f3f3f] disabled:opacity-40 text-zinc-200 text-xs rounded-lg px-3 py-1.5 transition-colors"
            >
              {urlSubmitting ? "Starting…" : "Fetch"}
            </button>
          </div>
          {urlError ? (
            <p className="text-[11px] text-red-500">{urlError}</p>
          ) : (
            <p className="text-[11px] text-zinc-600">
              Paste a Google Drive share link directly, or a direct-download
              link (Dropbox, WeTransfer, a CDN URL). A YouTube/Vimeo watch page
              won&apos;t work -- those don&apos;t expose the raw video file.
            </p>
          )}
        </div>
      )}

      {file && sourceMode === "file" && (
        <p className="text-[11px] text-zinc-500 mt-1 truncate">{file.name}</p>
      )}
    </Field>
  );
}

/** Reflects a job from the shared upload manager -- same data the floating tray reads, so the numbers always agree. */
function UploadProgressBar({ label, job }) {
  if (!job || job.status === "canceled") return null;

  if (job.status === "error") {
    return (
      <p className="text-xs text-red-500 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
        {label === "video" ? "Video" : "Trailer"} upload failed: {job.error}.
        Use Retry in the upload tray (bottom-right) to pick up where it left
        off.
      </p>
    );
  }

  if (job.status === "done") {
    return (
      <p className="text-xs text-emerald-500">
        {label === "video" ? "Video" : "Trailer"} uploaded.
      </p>
    );
  }

  if (job.status === "processing") {
    return (
      <p className="text-xs text-amber-500">
        {label === "video" ? "Video" : "Trailer"} is being fetched/processed on
        the server — this will keep going even if you close this window.
      </p>
    );
  }

  if (job.mode === "url") {
    return <p className="text-xs text-zinc-400">Starting fetch for {label}…</p>;
  }

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs text-zinc-400">
        <span>Uploading {label}…</span>
        <span>{job.percent}%</span>
      </div>
      <div className="h-1.5 bg-[#272727] rounded-full overflow-hidden">
        <div
          className="h-full bg-red-600 transition-all duration-150"
          style={{ width: `${job.percent}%` }}
        />
      </div>
      {job.note && <p className="text-xs text-amber-500">{job.note}</p>}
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
