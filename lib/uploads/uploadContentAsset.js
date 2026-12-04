import { initiateUpload, completeUpload, reportUploadProgress, reportUploadEnded } from "@/lib/api/distributorUploads";
import { uploadFileDirectly, UploadCanceledError } from "@/lib/uploads/directUpload";
import { fileFingerprint } from "@/lib/uploads/fingerprint";

/** Non-multipart uploads report progress to the server at most this often. */
const PROGRESS_REPORT_MS = 15000;

/** Server bookkeeping must never break an upload: fire and forget. */
function quietly(promise) {
  promise?.catch?.(() => {});
}

/**
 * The full three-call dance for attaching a video/trailer to an
 * already-created content row: ask the backend how to upload it, send
 * the bytes straight to the provider, then tell the backend it's done.
 *
 * Returns `{ promise, cancel }` instead of a bare Promise -- the upload
 * manager keeps this handle around for the lifetime of the job (which
 * may well outlive the component that started it) so a user can cancel
 * an in-flight background upload from the tray.
 *
 * @param {object} params
 * @param {"movie"|"series"|"reel"|"episode"} params.contentType
 * @param {number} params.contentId
 * @param {"video"|"trailer"} params.field
 * @param {File} params.file
 * @param {(percent: number) => void} [params.onProgress]
 * @param {(message: string) => void} [params.onRetrying] surfaced up to the tray so a transient chunk/part retry looks like "still working" rather than a frozen progress bar
 * @param {(message: string) => void} [params.onRetrying] surfaced up to the tray so a transient chunk/part retry looks like "still working" rather than a frozen progress bar
 * @param {object} [params.existingSession] reuse a session from a previous attempt at this exact upload instead of calling initiate() again -- this is what lets a manual retry actually pick up where a Bunny/TUS upload left off instead of starting a brand-new video+session from scratch (S3 multipart also skips already-completed parts when this is set; Mux still restarts its chunk sequence either way -- see uploadMuxChunked's docblock in directUpload.js for why)
 * @param {string} [params.existingProvider] provider name that came with existingSession (initiate() isn't called again to re-fetch it)
 * @param {Array<{part_number: number, etag: string}>} [params.completedParts] multipart (S3/Wasabi) only -- parts already uploaded in a previous attempt at this same session, to skip re-sending
 * @param {(session: object, provider: string) => void} [params.onSession] called once a session exists (freshly initiated, or the reused one) so the caller can stash it for a future retry
 * @param {(partNumber: number, etag: string) => void} [params.onPartCompleted] multipart only -- forwarded so the caller can accumulate completedParts for a future retry
 * @param {number} [params.uploadSessionId] the server's record of this upload, from a previous attempt (Studios Phase 4)
 * @param {(info: {uploadSessionId: ?number, resumed: boolean, progress: number, duplicates: Array}) => void} [params.onUploadInfo]
 *   Studios Phase 4: called once the server has answered -- whether it picked an interrupted upload of this same file back up, and any earlier uploads of the same file
 * @returns {{ promise: Promise<{provider: string}>, cancel: () => void }}
 */
export function uploadContentAsset({
  contentType,
  contentId,
  field,
  file,
  onProgress,
  onRetrying,
  existingSession,
  existingProvider,
  completedParts,
  onSession,
  onPartCompleted,
  uploadSessionId: existingUploadSessionId,
  onUploadInfo,
}) {
  let canceled = false;
  let cancelTransfer = () => {};
  let uploadSessionId = existingUploadSessionId || null;

  const promise = (async () => {
    let session = existingSession;
    let provider = existingProvider;
    let parts = completedParts || [];

    if (!session) {
      const fingerprint = await fileFingerprint(file);
      const initiated = await initiateUpload({ contentType, contentId, field, file, fingerprint });
      session = initiated.session;
      provider = initiated.provider;
      uploadSessionId = initiated.upload_session_id || null;

      // The server recognised an interrupted upload of this same file:
      // skip the parts that already landed.
      if (initiated.resumed && initiated.completed_parts?.length) {
        const known = new Map(parts.map((p) => [p.part_number, p]));
        initiated.completed_parts.forEach((p) => known.set(p.part_number, p));
        parts = [...known.values()];
        parts.forEach((p) => onPartCompleted?.(p.part_number, p.etag));
      }
      onUploadInfo?.({
        uploadSessionId,
        resumed: Boolean(initiated.resumed),
        progress: initiated.progress || 0,
        duplicates: initiated.duplicates || [],
      });
    }
    if (canceled) throw new UploadCanceledError();

    // Merge in whatever parts already succeeded last time, if any --
    // only meaningful for the multipart driver; harmless no-op for the
    // others since they just ignore an extra property.
    if (parts.length) {
      session = { ...session, alreadyCompletedParts: parts };
    }
    onSession?.(session, provider, uploadSessionId);

    let lastPercent = 0;
    let lastReport = 0;
    const transfer = uploadFileDirectly(
      file,
      session,
      (percent) => {
        lastPercent = percent;
        onProgress?.(percent);
        if (uploadSessionId && session.driver !== "multipart" && Date.now() - lastReport > PROGRESS_REPORT_MS) {
          lastReport = Date.now();
          quietly(reportUploadProgress(uploadSessionId, Math.round(percent)));
        }
      },
      onRetrying,
      (partNumber, etag) => {
        onPartCompleted?.(partNumber, etag);
        if (uploadSessionId) {
          quietly(reportUploadProgress(uploadSessionId, Math.round(lastPercent), [{ part_number: partNumber, etag }]));
        }
      },
    );
    cancelTransfer = transfer.cancel;
    const completionData = await transfer.promise;

    if (canceled) throw new UploadCanceledError();
    await completeUpload({ contentType, contentId, field, session, completionData, uploadSessionId });

    return { provider };
  })();

  // Tell the server how it ended, so the upload history shows it.
  promise.catch((err) => {
    if (!uploadSessionId) return;
    if (err instanceof UploadCanceledError) quietly(reportUploadEnded(uploadSessionId, "cancelled"));
    else quietly(reportUploadEnded(uploadSessionId, "failed", err?.message || "Upload failed."));
  });

  return {
    promise,
    cancel: () => {
      canceled = true;
      cancelTransfer();
    },
  };
}
