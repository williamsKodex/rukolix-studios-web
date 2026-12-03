import { initiateUpload, completeUpload } from "@/lib/api/distributorUploads";
import { uploadFileDirectly, UploadCanceledError } from "@/lib/uploads/directUpload";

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
}) {
  let canceled = false;
  let cancelTransfer = () => {};

  const promise = (async () => {
    let session = existingSession;
    let provider = existingProvider;

    if (!session) {
      const initiated = await initiateUpload({ contentType, contentId, field, file });
      session = initiated.session;
      provider = initiated.provider;
    }
    if (canceled) throw new UploadCanceledError();

    // Merge in whatever parts already succeeded last time, if any --
    // only meaningful for the multipart driver; harmless no-op for the
    // others since they just ignore an extra property.
    if (completedParts?.length) {
      session = { ...session, alreadyCompletedParts: completedParts };
    }
    onSession?.(session, provider);

    const transfer = uploadFileDirectly(
      file,
      session,
      (percent) => onProgress?.(percent),
      onRetrying,
      onPartCompleted,
    );
    cancelTransfer = transfer.cancel;
    const completionData = await transfer.promise;

    if (canceled) throw new UploadCanceledError();
    await completeUpload({ contentType, contentId, field, session, completionData });

    return { provider };
  })();

  return {
    promise,
    cancel: () => {
      canceled = true;
      cancelTransfer();
    },
  };
}
