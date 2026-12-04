"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { uploadContentAsset } from "@/lib/uploads/uploadContentAsset";
import { initiateUploadFromUrl, checkUrlFetchStatus } from "@/lib/api/distributorUploads";
import { UploadCanceledError } from "@/lib/uploads/directUpload";
import { ApiError } from "@/lib/api/client";

// How often to ask the backend whether a "processing" URL fetch has
// resolved yet. Fixed interval rather than exponential backoff --
// simple, and cheap enough (one small GET) not to need to be clever.
// Every backend path this polls (Mux's webhook + active re-check,
// Bunny's own bounded retry job, S3's one-shot job) reaches a terminal
// ready/failed state on its own eventually, so polling doesn't need an
// arbitrary give-up point of its own -- it just needs to keep asking.
const STATUS_POLL_INTERVAL_MS = 8000;

/**
 * Studio-wide upload manager, YouTube-style: a video/trailer upload is
 * started the moment a file is picked and lives here, in a provider
 * mounted once at the studio layout level -- NOT inside UploadModal.
 * That's the entire point: UploadModal can mount and unmount freely
 * (closed by the X button, backdrop click, Escape, or just navigating
 * to a different studio page) without touching the transfer, because
 * the transfer was never owned by the modal in the first place.
 *
 * Resilience to a bad connection lives in two places:
 *  - Each transport (directUpload.js) retries transient failures on its
 *    own: Mux chunks auto-retry via UpChunk and pause/resume across
 *    online/offline events; S3/Wasabi multipart retries a failed part
 *    with backoff; Bunny/TUS has its own built-in retry.
 *  - If a job still ends up "error" (retries exhausted, or the user
 *    canceled), retryUpload() below reuses the SAME session rather than
 *    starting over -- for Bunny that means tus-js-client's own resume
 *    actually kicks in, and for S3 it means only re-sending parts that
 *    didn't already land, not the whole file again.
 *
 * What none of this survives: a full page reload or closing the browser
 * tab. That's a hard browser limitation -- an in-flight XHR/fetch is
 * killed the moment the JS context that issued it goes away, and
 * nothing here is persisted to IndexedDB/localStorage or handed to a
 * service worker, so a reload mid-upload genuinely does start over. The
 * one partial exception is the Bunny/TUS driver, which fingerprints by
 * file name+size+type+mtime in localStorage; re-selecting the exact
 * same file after a reload resumes from the last uploaded chunk rather
 * than from 0%, but the app has no way to detect and offer that
 * automatically. A `beforeunload` warning below covers the reload/close
 * case so it's at least a deliberate choice, not an accident.
 */
const UploadManagerContext = createContext(null);

let jobIdCounter = 0;
function nextJobId() {
  jobIdCounter += 1;
  return `upload_${Date.now()}_${jobIdCounter}`;
}

export function UploadManagerProvider({ children }) {
  const [jobs, setJobs] = useState([]); // rendered state
  const handlesRef = useRef(new Map()); // jobId -> { cancel }
  const pollTimersRef = useRef(new Map()); // jobId -> setTimeout id, for "processing" URL jobs

  const patchJob = useCallback((jobId, patch) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, ...patch } : j)));
  }, []);

  /** Merges into job.retry specifically -- used to accumulate session/provider/completedParts as an upload progresses, without touching the job's own status/percent fields. `patch` can be an object or an updater function (retry) => partialPatch, for updates that need to read the current retry state (e.g. appending a completed part). */
  const patchRetry = useCallback((jobId, patch) => {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id !== jobId || !j.retry) return j;
        const delta = typeof patch === "function" ? patch(j.retry) : patch;
        return { ...j, retry: { ...j.retry, ...delta } };
      }),
    );
  }, []);

  const startUpload = useCallback(
    ({ contentType, contentId, field, file, title }) => {
      const jobId = nextJobId();

      setJobs((prev) => [
        ...prev,
        {
          id: jobId,
          contentType,
          contentId,
          field, // "video" | "trailer"
          filename: file.name,
          fileSize: file.size,
          title: title || file.name,
          status: "uploading", // uploading | done | error | canceled
          percent: 0,
          error: null,
          note: null, // transient "retrying automatically..." message -- see onRetrying below
          startedAt: Date.now(),
          // Kept so a failed job can actually be retried later without
          // asking the user to re-pick the file -- File objects are
          // cheap in-memory references, nothing is re-read from disk
          // until retry actually re-sends it. `session`/`provider` get
          // filled in once the first attempt has one, and `completedParts`
          // accumulates as multipart parts land -- both let a retry
          // resume rather than restart from scratch (see runFileUpload).
          retry: { kind: "file", contentType, contentId, field, file, title, session: null, provider: null, completedParts: [], uploadSessionId: null },
          duplicates: [], // Studios Phase 4: earlier uploads of this same file
        },
      ]);

      runFileUpload(jobId, { contentType, contentId, field, file });
      return jobId;
    },
    [], // eslint-disable-line react-hooks/exhaustive-deps -- runFileUpload is stable (defined below, closes over patchJob/handlesRef only)
  );

  /**
   * Does the actual transfer + wiring for a file upload. Used by both
   * startUpload() (new job, no prior session) and retryUpload() (same
   * job, reusing whatever session/parts a previous attempt got to).
   *
   * Reusing the session on retry -- rather than calling uploadContentAsset
   * with nothing and letting it call initiate() fresh every time, which
   * is what this used to do -- is what lets a retry actually pick up
   * where a previous attempt left off instead of starting over:
   *  - Bunny (TUS): the SAME upload target lets tus-js-client's own
   *    fingerprint-based resume actually kick in. Calling initiate()
   *    again mints a brand-new Bunny video + TUS endpoint every retry,
   *    which defeats TUS's resumability entirely even though the
   *    protocol itself supports it fine.
   *  - S3/Wasabi multipart: the SAME upload_id + presigned part URLs,
   *    plus completedParts, mean a retry only re-sends parts that
   *    actually failed -- not the whole file again.
   *  - Mux: reusing the same upload_url is still strictly better than
   *    minting a new one (avoids piling up abandoned Mux upload objects),
   *    though UpChunk itself always restarts its own chunk sequence from
   *    byte 0 on a fresh instance either way -- see uploadMuxChunked's
   *    docblock in directUpload.js.
   */
  function runFileUpload(jobId, { contentType, contentId, field, file, session, provider, completedParts, uploadSessionId }) {
    const handle = uploadContentAsset({
      contentType,
      contentId,
      field,
      file,
      existingSession: session,
      existingProvider: provider,
      completedParts,
      uploadSessionId,
      onProgress: (percent) => patchJob(jobId, { percent }),
      onRetrying: (note) => patchJob(jobId, { note }),
      onSession: (newSession, newProvider, newUploadSessionId) =>
        patchRetry(jobId, { session: newSession, provider: newProvider, uploadSessionId: newUploadSessionId || null }),
      onUploadInfo: ({ resumed, progress, duplicates }) =>
        patchJob(jobId, {
          duplicates: duplicates || [],
          note: resumed ? `Continuing the earlier upload of this file from ${progress}%.` : null,
        }),
      onPartCompleted: (partNumber, etag) =>
        patchRetry(jobId, (retry) => ({
          completedParts: [...(retry.completedParts || []).filter((p) => p.part_number !== partNumber), { part_number: partNumber, etag }],
        })),
    });
    handlesRef.current.set(jobId, handle);

    handle.promise
      .then(() => {
        patchJob(jobId, { status: "done", percent: 100, note: null });
      })
      .catch((err) => {
        if (err instanceof UploadCanceledError) {
          patchJob(jobId, { status: "canceled", note: null });
          return;
        }
        const message =
          err instanceof ApiError ? err.message : err?.message || "Upload failed.";
        patchJob(jobId, { status: "error", error: message, note: null });
      })
      .finally(() => {
        handlesRef.current.delete(jobId);
      });
  }

  /**
   * "Paste a video URL" -- unlike startUpload(), the browser sends no
   * bytes at all here (see lib/api/distributorUploads.js), so there's
   * no percent to report. The single API call either comes back
   * "pending" (Mux/Bunny are still fetching/transcoding server-side,
   * resolved later via webhook/queued job -- see backend) or, in the
   * rare case a provider resolves synchronously, already done.
   */
  const startUrlUpload = useCallback(({ contentType, contentId, field, sourceUrl, filename, title }) => {
    const jobId = nextJobId();

    setJobs((prev) => [
      ...prev,
      {
        id: jobId,
        contentType,
        contentId,
        field,
        filename: filename || sourceUrl,
        fileSize: 0,
        title: title || filename || sourceUrl,
        status: "uploading", // shown as an indeterminate spinner, not a percent bar -- see UploadTray/UploadProgressBar
        mode: "url",
        percent: null,
        error: null,
        startedAt: Date.now(),
        retry: { kind: "url", contentType, contentId, field, sourceUrl, filename, title },
      },
    ]);

    runUrlUpload(jobId, { contentType, contentId, field, sourceUrl, filename });
    return jobId;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- see startUpload's note

  /** Does the actual API call + wiring for a URL fetch. Used by both startUrlUpload() (new job) and retryUpload() (same job, reset in place). */
  function runUrlUpload(jobId, { contentType, contentId, field, sourceUrl, filename }) {
    initiateUploadFromUrl({ contentType, contentId, field, sourceUrl, filename })
      .then((result) => {
        if (result?.pending) {
          // THE BUG: this used to just set status to "processing" and
          // stop -- nothing anywhere ever called patchJob() on this
          // job again after that. Mux/Bunny/S3 finishing (or failing)
          // the fetch server-side had no way to reach the frontend at
          // all, so the tray was stuck reading "processing" forever
          // regardless of what actually happened on the backend.
          // Polling closes that loop.
          patchJob(jobId, { status: "processing" });
          schedulePoll(jobId, { contentType, contentId, field });
        } else {
          patchJob(jobId, { status: "done" });
        }
      })
      .catch((err) => {
        const message = err instanceof ApiError ? err.message : err?.message || "Couldn't start the fetch.";
        patchJob(jobId, { status: "error", error: message });
      });
  }

  /** One polling tick for a "processing" URL job -- checks GET /distributor/uploads/status and either resolves the job (done/error) or schedules the next tick. */
  function pollOnce(jobId, params) {
    checkUrlFetchStatus(params)
      .then((result) => {
        if (result?.status === "ready") {
          patchJob(jobId, { status: "done" });
          pollTimersRef.current.delete(jobId);
        } else if (result?.status === "failed") {
          patchJob(jobId, {
            status: "error",
            error: result.message || "The video could not be fetched from that URL.",
          });
          pollTimersRef.current.delete(jobId);
        } else {
          // Still pending -- keep polling. Covers both a genuinely
          // slow transcode and a transient blip, without treating
          // either as a failure.
          schedulePoll(jobId, params);
        }
      })
      .catch(() => {
        // A failed status CHECK (e.g. the distributor's own connection
        // dropped, exactly the scenario that was originally reported)
        // is not the same as a failed UPLOAD -- the fetch keeps running
        // server-side either way. Just try again rather than flipping
        // the job to "error" because our poll request itself couldn't
        // get through.
        schedulePoll(jobId, params);
      });
  }

  function schedulePoll(jobId, params) {
    const timer = setTimeout(() => pollOnce(jobId, params), STATUS_POLL_INTERVAL_MS);
    pollTimersRef.current.set(jobId, timer);
  }

  function clearPoll(jobId) {
    const timer = pollTimersRef.current.get(jobId);
    if (timer) {
      clearTimeout(timer);
      pollTimersRef.current.delete(jobId);
    }
  }

  /**
   * Actually retries a failed (or canceled) job in place -- same job
   * id, same position in the tray -- rather than the old "retry"
   * button, which was really just dismissJob() in disguise: it removed
   * the job from `jobs`, and once `jobs` was empty the tray itself
   * unmounted (see UploadTray.js: `if (jobs.length === 0) return null`).
   * That's exactly what made a failed upload look like it "vanished"
   * when retry was clicked with the network still down.
   */
  const retryUpload = useCallback((jobId) => {
    setJobs((prev) => {
      const job = prev.find((j) => j.id === jobId);
      if (!job?.retry) return prev;

      clearPoll(jobId);

      if (job.retry.kind === "file") {
        runFileUpload(jobId, job.retry);
      } else {
        runUrlUpload(jobId, job.retry);
      }

      return prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: "uploading",
              // Multipart resume recalculates the real percentage within
              // moments (its pre-fill logic in directUpload.js counts
              // already-completed parts immediately), so keep the last
              // known value instead of visibly snapping back to 0 first.
              percent: j.mode === "url" ? null : j.retry?.completedParts?.length ? j.percent : 0,
              error: null,
              note: null,
            }
          : j,
      );
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- see startUpload's note

  /** Cancel any still-running job(s) targeting this exact content+field -- used when a file is re-picked before the previous one finished. */
  const cancelJobsFor = useCallback((contentType, contentId, field) => {
    setJobs((prev) => {
      prev
        .filter(
          (j) =>
            j.contentType === contentType &&
            j.contentId === contentId &&
            j.field === field &&
            j.status === "uploading",
        )
        .forEach((j) => handlesRef.current.get(j.id)?.cancel());
      return prev;
    });
  }, []);

  const cancelUpload = useCallback((jobId) => {
    handlesRef.current.get(jobId)?.cancel();
  }, []);

  const dismissJob = useCallback((jobId) => {
    handlesRef.current.get(jobId)?.cancel();
    clearPoll(jobId);
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  }, []);

  const activeCount = jobs.filter((j) => j.status === "uploading" || j.status === "processing").length;
  // Only a real in-browser byte transfer is actually interrupted by
  // closing the tab -- a "processing" job is already running entirely
  // server-side (Mux/Bunny/S3), so closing the tab doesn't lose it,
  // just this tab's view of its progress. Warning as if it would be
  // lost would be misleading.
  const interruptibleCount = jobs.filter((j) => j.status === "uploading").length;

  // Belt-and-suspenders: if the provider itself ever unmounts (it
  // shouldn't, it's mounted once at the studio layout level), don't
  // leave orphaned setTimeout polls running.
  useEffect(() => {
    const timers = pollTimersRef.current;
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, []);

  // The one case background upload genuinely cannot survive: the tab
  // actually closing or reloading. Warn instead of silently losing work.
  useEffect(() => {
    function handleBeforeUnload(e) {
      if (interruptibleCount === 0) return;
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [interruptibleCount]);

  return (
    <UploadManagerContext.Provider
      value={{ jobs, activeCount, startUpload, startUrlUpload, retryUpload, cancelJobsFor, cancelUpload, dismissJob }}
    >
      {children}
    </UploadManagerContext.Provider>
  );
}

export function useUploadManager() {
  const ctx = useContext(UploadManagerContext);
  if (!ctx) {
    throw new Error("useUploadManager must be used within an UploadManagerProvider");
  }
  return ctx;
}
