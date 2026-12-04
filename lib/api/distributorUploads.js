import { apiFetch } from "@/lib/api/client";

/**
 * @param {object} params
 * @param {"movie"|"series"|"reel"} params.contentType
 * @param {number} params.contentId
 * @param {"video"|"trailer"} params.field
 * @param {File} params.file
 */
export function initiateUpload({ contentType, contentId, field, file, fingerprint, resume = true }) {
  return apiFetch("/distributor/uploads/initiate", {
    method: "POST",
    body: {
      content_type: contentType,
      content_id: contentId,
      field,
      filename: file.name,
      byte_size: file.size,
      mime_type: file.type || "application/octet-stream",
      // Studios Phase 4: lets the server resume an interrupted upload of
      // this same file and warn when it was already uploaded elsewhere.
      fingerprint: fingerprint || null,
      resume,
    },
  });
}

export function completeUpload({ contentType, contentId, field, session, completionData, uploadSessionId }) {
  return apiFetch("/distributor/uploads/complete", {
    method: "POST",
    body: {
      content_type: contentType,
      content_id: contentId,
      field,
      session,
      completion_data: completionData || {},
      upload_session_id: uploadSessionId || null,
    },
  });
}

/* Studios Phase 4: the server's record of browser uploads. */

/** Progress (0-100) and, for multipart uploads, the parts that have landed. */
export function reportUploadProgress(uploadSessionId, progress, completedParts) {
  return apiFetch(`/distributor/uploads/sessions/${uploadSessionId}/progress`, {
    method: "POST",
    body: { progress, completed_parts: completedParts || null },
  });
}

/** The upload was paused, failed or cancelled in this browser. */
export function reportUploadEnded(uploadSessionId, status, error) {
  return apiFetch(`/distributor/uploads/sessions/${uploadSessionId}/end`, {
    method: "POST",
    body: { status, error: error ? String(error).slice(0, 500) : null },
  });
}

/** Recent browser uploads; `open: true` for unfinished ones only. */
export function listUploadSessions({ open = false } = {}) {
  return apiFetch(`/distributor/uploads/sessions${open ? "?open=1" : ""}`);
}

/**
 * "Paste a video URL" instead of picking a local file -- Dropbox/
 * WeTransfer/CDN direct links, or a Google Drive file exported as a
 * direct-download link (a normal Drive share link won't work; see
 * DistributorUploadSessionController::initiateFromUrl). No bytes ever
 * pass through the browser: Mux/Bunny fetch the URL themselves, and
 * S3/Wasabi downloads it through the Laravel server via a queued job.
 * Either way this call returns almost immediately with the content row
 * as it stands right now -- for Mux/Bunny that's usually still
 * `pending: true` since transcoding/fetching continues in the
 * background, resolved later the same way a normal upload would be.
 *
 * @param {object} params
 * @param {"movie"|"series"|"reel"} params.contentType
 * @param {number} params.contentId
 * @param {"video"|"trailer"} params.field
 * @param {string} params.sourceUrl
 * @param {string} [params.filename]
 */
export function initiateUploadFromUrl({ contentType, contentId, field, sourceUrl, filename }) {
  return apiFetch("/distributor/uploads/initiate-from-url", {
    method: "POST",
    body: {
      content_type: contentType,
      content_id: contentId,
      field,
      source_url: sourceUrl,
      filename,
    },
  });
}

/**
 * Polled by UploadManagerContext while a "paste a URL" job is showing
 * as `processing` -- that state used to be a dead end: initiateUploadFromUrl()
 * only reports the fetch STARTED, and nothing ever called back to say
 * how it finished, so the tray was stuck on "uploading in the
 * background" forever regardless of whether Mux/Bunny/S3 actually
 * succeeded, failed, or the URL turned out to be un-fetchable (e.g. a
 * Google Drive share link instead of a direct download link).
 *
 * @returns {Promise<{status: "pending"|"ready"|"failed", url: ?string, download_url: ?string, message: ?string}>}
 */
export function checkUrlFetchStatus({ contentType, contentId, field }) {
  const query = new URLSearchParams({
    content_type: contentType,
    content_id: contentId,
    field,
  });
  return apiFetch(`/distributor/uploads/status?${query.toString()}`);
}
