"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code2,
  Palette,
  Megaphone,
  LifeBuoy,
  MessagesSquare,
  Users,
  Landmark,
  Scale,
  Camera,
  Clapperboard,
  Settings,
  TrendingUp,
  Search,
  MapPin,
  ChevronDown,
  ChevronUp,
  FileText,
  Share2,
  ArrowLeft,
  Briefcase,
  X,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import RootLayout from "@/Components/RootLayouts";
import CareerHero from "@/Components/career/CareerHero";
import { api } from "@/lib/api/axiosApi";
// import { api } from "@/util/api";

/* -------------------------------------------------------------------------
   DATA
   Departments/jobs now come from the backend (see routes/api.php ->
   Career\CareerController). CATEGORIES stays a local constant because it
   mirrors a fixed, backend-validated enum (Department::CATEGORIES) rather
   than something that needs its own fetch.
------------------------------------------------------------------------- */

const CATEGORIES = [
  "Tech",
  "Creative",
  "Growth",
  "Support",
  "People",
  "Operations",
];

// Maps the icon key string the backend sends (e.g. "Code2") to the actual
// lucide-react component. Keep this in sync with Department::ICONS on the
// backend — adding an icon there without adding it here just falls back
// to Briefcase.
const ICON_MAP = {
  Code2,
  Palette,
  Megaphone,
  LifeBuoy,
  MessagesSquare,
  Users,
  Landmark,
  Scale,
  Camera,
  Clapperboard,
  Settings,
  TrendingUp,
};

function formatDate(date) {
  if (!date) return "";
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${mm}-${dd}-${date.getFullYear()}`;
}

// The API returns postingDate as an ISO "YYYY-MM-DD" string (JSON has no
// native Date type) and icon as a string key — normalize both here so the
// rest of the page can keep working with real Date objects/components,
// same as when this data was generated locally.
function normalizeJob(job) {
  return {
    ...job,
    postingDate: job.postingDate ? new Date(job.postingDate) : null,
    Icon: ICON_MAP[job.icon] ?? Briefcase,
  };
}

/* -------------------------------------------------------------------------
   SMALL SHARED PIECES
------------------------------------------------------------------------- */

function FadeUp({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------
   TOP SEARCH BAR
------------------------------------------------------------------------- */

function SearchBar({
  keyword,
  onKeywordChange,
  place,
  onPlaceChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  onSubmit,
}) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const sortLabels = {
    relevance: "Relevance",
    newest: "Newest",
    title: "Job Title (A–Z)",
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative flex-1 sm:min-w-[220px]">
          <input
            type="text"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="Search jobs by keyword"
            aria-label="Search jobs by keyword"
            className="w-full rounded-full border border-white/15 bg-[#1a1a1a] py-3 pl-4 pr-11 text-sm text-white placeholder-neutral-400 outline-none focus:border-rose-500"
          />
          <Search
            className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
        </div>

        <div className="relative flex-1 sm:min-w-[220px]">
          <input
            type="text"
            value={place}
            onChange={(e) => onPlaceChange(e.target.value)}
            placeholder='City, state, zip code or "remote"'
            aria-label="Search by location"
            className="w-full rounded-full border border-white/15 bg-[#1a1a1a] py-3 pl-4 pr-11 text-sm text-white placeholder-neutral-400 outline-none focus:border-rose-500"
          />
          <MapPin
            className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
        </div>

        <button
          type="button"
          onClick={onSubmit}
          className="rounded-full bg-white px-6 py-3 text-sm font-bold text-black transition-transform hover:scale-[1.03] active:scale-[0.97] sm:w-auto"
        >
          GO
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full px-3 py-3 text-sm font-semibold text-white hover:text-rose-400 sm:px-1"
          >
            Advanced Options
            <ChevronDown
              className={`h-4 w-4 transition-transform ${advancedOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
          {advancedOpen && (
            <div className="absolute left-0 z-20 mt-2 w-56 rounded-xl border border-white/10 bg-[#1a1a1a] p-2 shadow-xl">
              <p className="px-2 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                Category
              </p>
              <button
                onClick={() => {
                  onCategoryChange("all");
                  setAdvancedOpen(false);
                }}
                className={`block w-full rounded-lg px-2 py-2 text-left text-sm ${
                  category === "all"
                    ? "bg-rose-600 text-white"
                    : "text-neutral-300 hover:bg-white/5"
                }`}
              >
                All Categories
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    onCategoryChange(c);
                    setAdvancedOpen(false);
                  }}
                  className={`block w-full rounded-lg px-2 py-2 text-left text-sm ${
                    category === c
                      ? "bg-rose-600 text-white"
                      : "text-neutral-300 hover:bg-white/5"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <div className="relative">
          <button
            type="button"
            onClick={() => setSortOpen((v) => !v)}
            className="flex items-center gap-1.5 text-sm font-medium text-white"
          >
            Sort by: <span className="font-semibold">{sortLabels[sort]}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${sortOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
          {sortOpen && (
            <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-white/10 bg-[#1a1a1a] p-2 shadow-xl">
              {Object.entries(sortLabels).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => {
                    onSortChange(key);
                    setSortOpen(false);
                  }}
                  className={`block w-full rounded-lg px-2 py-2 text-left text-sm ${
                    sort === key
                      ? "bg-rose-600 text-white"
                      : "text-neutral-300 hover:bg-white/5"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Illustration({ flip = false }) {
  return (
    <svg
      viewBox="0 0 200 160"
      className={`h-32 w-32 text-rose-500/70 sm:h-40 sm:w-40 ${flip ? "-scale-x-100" : ""}`}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="100" cy="80" r="70" className="fill-white/[0.03]" />
      <rect
        x="65"
        y="45"
        width="60"
        height="78"
        rx="6"
        className="fill-[#141414] stroke-current"
        strokeWidth="2"
      />
      <line
        x1="76"
        y1="62"
        x2="114"
        y2="62"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <line
        x1="76"
        y1="74"
        x2="114"
        y2="74"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
      <line
        x1="76"
        y1="86"
        x2="104"
        y2="86"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
      <circle cx="90" cy="105" r="5" className="fill-current" opacity="0.8" />
      <line
        x1="100"
        y1="105"
        x2="114"
        y2="105"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M137 40 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z"
        className="fill-current"
        opacity="0.9"
      />
      <circle cx="55" cy="115" r="3" className="fill-current" opacity="0.6" />
    </svg>
  );
}

/* -------------------------------------------------------------------------
   RESUME BANNER (collapsible open-jobs strip + drag & drop resume matcher)
------------------------------------------------------------------------- */

function ResumeBanner({
  jobCount,
  isOpen,
  onToggle,
  resumeFile,
  onFile,
  matching,
  matchError,
  matchedCount,
  onClearMatch,
}) {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 bg-[#2a2a2a] px-5 py-4 text-left"
      >
        <span className="flex items-center gap-3 text-sm text-neutral-200">
          <Users
            className="h-4 w-4 shrink-0 text-neutral-400"
            aria-hidden="true"
          />
          <span>
            <strong className="font-bold text-white">
              {jobCount} open jobs.
            </strong>{" "}
            Use your resume/CV to get matched with the right job.
          </span>
        </span>
        {isOpen ? (
          <ChevronUp
            className="h-4 w-4 shrink-0 text-neutral-300"
            aria-hidden="true"
          />
        ) : (
          <ChevronDown
            className="h-4 w-4 shrink-0 text-neutral-300"
            aria-hidden="true"
          />
        )}
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="resume-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="bg-black"
          >
            <div className="grid grid-cols-1 gap-0 sm:grid-cols-[1fr_1.2fr_1fr]">
              {/* Left visual placeholder */}
              <div className="relative hidden h-56 items-center justify-center bg-gradient-to-br from-neutral-800 to-neutral-900 sm:flex">
                <Illustration />
              </div>

              {/* Middle: resume dropzone */}
              <div className="flex flex-col items-center justify-center px-6 py-8 text-center sm:px-10">
                <h3 className="text-lg font-semibold text-white sm:text-xl">
                  Let your resume/CV search for positions
                </h3>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const dropped = e.dataTransfer.files?.[0];
                    if (dropped) onFile(dropped);
                  }}
                  className={`mt-5 flex w-full max-w-sm flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-8 transition-colors ${
                    isDragging
                      ? "border-rose-400 bg-rose-500/5"
                      : "border-rose-600/70"
                  }`}
                >
                  {matching ? (
                    <Loader2
                      className="h-6 w-6 animate-spin text-rose-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <FileText
                      className="h-6 w-6 text-neutral-300"
                      aria-hidden="true"
                    />
                  )}

                  {resumeFile ? (
                    <p className="text-sm text-white">{resumeFile.name}</p>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-white">
                        Drag &amp; drop file
                      </p>
                      <p className="text-xs text-neutral-500">
                        (doc, docx, pdf or txt)
                      </p>
                    </>
                  )}

                  <label className="mt-1 cursor-pointer rounded-full bg-white px-5 py-2 text-xs font-bold text-black transition-transform hover:scale-105 active:scale-95">
                    SELECT FILE
                    <input
                      type="file"
                      accept=".doc,.docx,.pdf,.txt"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) onFile(f);
                      }}
                    />
                  </label>

                  {matching && (
                    <p className="text-xs text-neutral-400">
                      Matching your resume to open roles…
                    </p>
                  )}
                  {matchError && (
                    <p className="text-xs text-rose-400">{matchError}</p>
                  )}
                  {!matching && !matchError && matchedCount !== null && (
                    <div className="text-center">
                      <p className="text-xs text-emerald-400">
                        Found {matchedCount} matching{" "}
                        {matchedCount === 1 ? "job" : "jobs"} — showing them
                        below.
                      </p>
                      <button
                        type="button"
                        onClick={onClearMatch}
                        className="mt-1 text-[11px] font-semibold text-neutral-400 underline hover:text-white"
                      >
                        Clear match, show all jobs
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right visual placeholder */}
              <div className="relative hidden h-56 items-center justify-center bg-gradient-to-bl from-rose-900/40 to-neutral-900 sm:flex">
                <Illustration />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------
   JOB LIST (left sidebar)
------------------------------------------------------------------------- */

function JobListItem({ job, isActive, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(job.id)}
      className={`w-full rounded-xl border px-4 py-3.5 text-left transition-colors ${
        isActive
          ? "border-rose-500 bg-rose-600 text-white"
          : "border-white/10 bg-[#1c1c1c] text-white hover:border-white/25"
      }`}
    >
      <p className="text-sm font-bold">{job.title}</p>
      <p
        className={`mt-2 flex items-start gap-1.5 text-xs ${
          isActive ? "text-white/90" : "text-neutral-400"
        }`}
      >
        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {job.location}
      </p>
      <p
        className={`mt-2 text-xs ${isActive ? "text-white/80" : "text-neutral-500"}`}
      >
        {job.department}
      </p>
    </button>
  );
}

function JobList({ jobs, activeId, onSelect, loading, error }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-dashed border-white/10 px-4 py-10">
        <Loader2
          className="h-5 w-5 animate-spin text-neutral-500"
          aria-hidden="true"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-dashed border-rose-900/60 bg-rose-950/20 px-4 py-10 text-center">
        <p className="text-sm font-medium text-rose-300">{error}</p>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 px-4 py-10 text-center">
        <Briefcase
          className="mx-auto h-6 w-6 text-neutral-600"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-white">
          No jobs match your search
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Try a different keyword or location.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {jobs.map((job) => (
        <JobListItem
          key={job.id}
          job={job}
          isActive={job.id === activeId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------
   APPLY FORM (inline, inside JobDetail)
------------------------------------------------------------------------- */

function ApplyForm({ job, onClose, onSubmitted }) {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    cover_note: "",
  });
  const [resume, setResume] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!resume) {
      setError("Attach your resume/CV to apply.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const body = new FormData();
      body.append("full_name", form.full_name);
      body.append("email", form.email);
      if (form.phone) body.append("phone", form.phone);
      if (form.cover_note) body.append("cover_note", form.cover_note);
      body.append("resume", resume);

      const { data } = await api.post(`careers/jobs/${job.id}/apply`, body, {
        headers: { "Content-Type": undefined }, // let the browser set the multipart boundary
      });

      onSubmitted(
        data?.message || "Application submitted — we'll be in touch.",
      );
    } catch (err) {
      const details = err?.response?.data?.details;
      const firstDetail = details ? Object.values(details)[0]?.[0] : null;
      setError(
        firstDetail ||
          err?.response?.data?.error ||
          "Couldn't submit your application. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 rounded-xl border border-white/10 bg-[#141414] p-5 text-left"
    >
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-white">Apply for {job.title}</h4>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close application form"
          className="text-neutral-500 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          required
          type="text"
          placeholder="Full name"
          value={form.full_name}
          onChange={(e) => update("full_name", e.target.value)}
          className="rounded-lg border border-white/15 bg-[#1a1a1a] px-3 py-2.5 text-sm text-white placeholder-neutral-500 outline-none focus:border-rose-500"
        />
        <input
          required
          type="email"
          placeholder="Email address"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className="rounded-lg border border-white/15 bg-[#1a1a1a] px-3 py-2.5 text-sm text-white placeholder-neutral-500 outline-none focus:border-rose-500"
        />
        <input
          type="tel"
          placeholder="Phone (optional)"
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          className="rounded-lg border border-white/15 bg-[#1a1a1a] px-3 py-2.5 text-sm text-white placeholder-neutral-500 outline-none focus:border-rose-500 sm:col-span-2"
        />
        <textarea
          placeholder="A short note (optional)"
          value={form.cover_note}
          onChange={(e) => update("cover_note", e.target.value)}
          rows={3}
          className="rounded-lg border border-white/15 bg-[#1a1a1a] px-3 py-2.5 text-sm text-white placeholder-neutral-500 outline-none focus:border-rose-500 sm:col-span-2"
        />

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-rose-600/70 px-3 py-2.5 text-sm text-neutral-300 sm:col-span-2">
          <span className="flex items-center gap-2 truncate">
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            {resume ? resume.name : "Attach resume/CV (doc, docx, pdf or txt)"}
          </span>
          <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-black">
            Browse
          </span>
          <input
            type="file"
            required
            accept=".doc,.docx,.pdf,.txt"
            className="hidden"
            onChange={(e) => setResume(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>

      {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-rose-600 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {submitting ? "Submitting…" : "Submit application"}
      </button>
    </form>
  );
}

/* -------------------------------------------------------------------------
   JOB DETAIL (right panel)
------------------------------------------------------------------------- */

function JobDetail({ job, onBack }) {
  const [applyOpen, setApplyOpen] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState("");

  // Reset local UI state whenever the selected job changes.
  useEffect(() => {
    setApplyOpen(false);
    setSubmittedMessage("");
  }, [job?.id]);

  if (!job) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-white/10 px-6 py-20 text-center">
        <Briefcase className="h-8 w-8 text-neutral-600" aria-hidden="true" />
        <p className="mt-4 text-sm text-neutral-400">
          Select a job on the left to see full details.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-rose-600/60 bg-black">
      <div className="flex items-center justify-between border-b border-white/5 px-6 py-4 sm:px-9">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white sm:hidden"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to jobs
        </button>
        <span className="hidden sm:block" />
        <button
          type="button"
          aria-label="Share this job"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 text-white transition-transform hover:scale-105 active:scale-95"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="px-6 py-8 text-center sm:px-9">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          {job.title}
        </h2>
        <p className="mt-2 text-sm font-semibold text-neutral-300 sm:text-base">
          {job.location}
        </p>

        {submittedMessage ? (
          <p className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-emerald-400">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {submittedMessage}
          </p>
        ) : (
          <button
            type="button"
            onClick={() => setApplyOpen((v) => !v)}
            className="mt-6 rounded-full border border-rose-500 bg-transparent px-8 py-2.5 text-sm font-bold text-rose-400 transition-colors hover:bg-rose-600 hover:text-white"
          >
            {applyOpen ? "CANCEL" : "APPLY NOW"}
          </button>
        )}

        {applyOpen && !submittedMessage && (
          <ApplyForm
            job={job}
            onClose={() => setApplyOpen(false)}
            onSubmitted={(message) => {
              setApplyOpen(false);
              setSubmittedMessage(message);
            }}
          />
        )}
      </div>

      <div className="border-t border-rose-600/60" />

      <div className="grid grid-cols-2 gap-6 px-6 py-6 text-sm sm:grid-cols-4 sm:px-9">
        <div>
          <p className="font-semibold text-white">Job Posting Date</p>
          <p className="mt-1 text-neutral-400">{formatDate(job.postingDate)}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Job Requisition ID</p>
          <p className="mt-1 text-neutral-400">{job.reqId}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Teams</p>
          <p className="mt-1 text-neutral-400">{job.department}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Work Type</p>
          <p className="mt-1 text-neutral-400">{job.workType}</p>
        </div>
      </div>

      <div className="border-t border-rose-600/60" />

      <div className="space-y-4 px-6 py-8 text-sm leading-relaxed text-neutral-300 sm:px-9 sm:text-base">
        <p>{job.description}</p>
        {job.support?.length > 0 && (
          <>
            <p className="font-semibold text-white">
              In this role, you will support across:
            </p>
            <ul className="list-disc space-y-1 pl-5 text-neutral-300">
              {job.support.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------
   PAGE
------------------------------------------------------------------------- */

export default function CareersPage() {
  const [keyword, setKeyword] = useState("");
  const [place, setPlace] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("relevance");
  const [bannerOpen, setBannerOpen] = useState(true);
  const [mobileView, setMobileView] = useState("list"); // "list" | "detail"

  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [activeId, setActiveId] = useState(null);

  const [resumeFile, setResumeFile] = useState(null);
  const [matching, setMatching] = useState(false);
  const [matchError, setMatchError] = useState("");
  const [matchedJobs, setMatchedJobs] = useState(null); // null = no match applied

  const fetchSeq = useRef(0);

  async function loadJobs() {
    const seq = ++fetchSeq.current;
    setLoadingJobs(true);
    setJobsError("");

    try {
      const { data } = await api.get("careers/jobs", {
        params: {
          keyword: keyword.trim() || undefined,
          location: place.trim() || undefined,
          category: category !== "all" ? category : undefined,
          sort,
        },
      });

      if (seq !== fetchSeq.current) return; // a newer request already started

      const list = (data?.data ?? []).map(normalizeJob);
      setJobs(list);
      setActiveId((prev) =>
        list.find((j) => j.id === prev) ? prev : (list[0]?.id ?? null),
      );
    } catch (err) {
      if (seq !== fetchSeq.current) return;
      setJobsError(
        err?.response?.data?.error || "Couldn't load open roles right now.",
      );
      setJobs([]);
      setActiveId(null);
    } finally {
      if (seq === fetchSeq.current) setLoadingJobs(false);
    }
  }

  // Debounced fetch whenever a filter changes.
  useEffect(() => {
    const t = setTimeout(loadJobs, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword, place, category, sort]);

  const visibleJobs = matchedJobs ?? jobs;
  const activeJob = visibleJobs.find((j) => j.id === activeId) ?? null;

  function handleSelectJob(id) {
    setActiveId(id);
    setMobileView("detail");
  }

  async function handleResumeFile(file) {
    setResumeFile(file);
    setMatching(true);
    setMatchError("");
    setMatchedJobs(null);

    try {
      const body = new FormData();
      body.append("resume", file);

      const { data } = await api.post("careers/resume-match", body, {
        headers: { "Content-Type": undefined },
      });

      const matched = (data?.matched_jobs ?? []).map(normalizeJob);
      setMatchedJobs(matched);
      if (matched.length > 0) {
        setActiveId(matched[0].id);
      }
    } catch (err) {
      setMatchError(
        err?.response?.data?.error || "Couldn't match your resume right now.",
      );
    } finally {
      setMatching(false);
    }
  }

  function clearMatch() {
    setMatchedJobs(null);
    setResumeFile(null);
    setMatchError("");
    setActiveId(jobs[0]?.id ?? null);
  }

  return (
    <RootLayout>
      <main className="min-h-screen pt-20 bg-black text-white">
        <CareerHero />

        <section className="px-4 py-12 sm:px-10 md:py-16">
          <div className="mx-auto max-w-6xl">
            <SearchBar
              keyword={keyword}
              onKeywordChange={setKeyword}
              place={place}
              onPlaceChange={setPlace}
              category={category}
              onCategoryChange={setCategory}
              sort={sort}
              onSortChange={setSort}
              onSubmit={loadJobs}
            />

            <ResumeBanner
              jobCount={jobs.length}
              isOpen={bannerOpen}
              onToggle={() => setBannerOpen((v) => !v)}
              resumeFile={resumeFile}
              onFile={handleResumeFile}
              matching={matching}
              matchError={matchError}
              matchedCount={matchedJobs?.length ?? null}
              onClearMatch={clearMatch}
            />

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-[320px_1fr]">
              {/* Job list — always visible on desktop, toggled on mobile */}
              <div
                className={`${mobileView === "detail" ? "hidden" : "block"} sm:block`}
              >
                <div className="max-h-[70vh] overflow-y-auto pr-1 sm:max-h-[75vh]">
                  <JobList
                    jobs={visibleJobs}
                    activeId={activeId}
                    onSelect={handleSelectJob}
                    loading={loadingJobs && !matchedJobs}
                    error={jobsError}
                  />
                </div>
              </div>

              {/* Job detail — always visible on desktop, toggled on mobile */}
              <div
                className={`${mobileView === "list" ? "hidden" : "block"} sm:block`}
              >
                <JobDetail
                  job={activeJob}
                  onBack={() => setMobileView("list")}
                />
              </div>
            </div>
          </div>
        </section>
      </main>
    </RootLayout>
  );
}
