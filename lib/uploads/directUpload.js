import * as tus from "tus-js-client";
import * as UpChunk from "@mux/upchunk";

/**
 * Uploads a file straight to whichever provider the backend configured
 * (S3/Wasabi single PUT or multipart, Mux direct upload, Bunny Stream
 * TUS) -- the browser never sends the file body through the Next.js/
 * Laravel servers. `session` is exactly what
 * POST /distributor/uploads/initiate returned.
 *
 * Returns `{ promise, cancel }` rather than a bare Promise so a caller
 * (the upload manager) can abort an in-flight transfer -- e.g. the user
 * picked the wrong file and re-selected, or explicitly canceled from
 * the upload tray. `cancel()` is always safe to call, including after
 * completion (no-op) or multiple times.
 *
 * @param {File} file
 * @param {object} session
 * @param {(percent: number) => void} onProgress
 * @param {(message: string) => void} [onRetrying] called when a chunk/part hit a transient failure and is about to retry automatically -- lets the UI show "still working, having some trouble" instead of looking frozen
 * @param {(partNumber: number, etag: string) => void} [onPartCompleted] multipart (S3/Wasabi) only -- called as each part succeeds, so a retry after a later part fails can skip re-uploading the ones that already landed
 * @returns {{ promise: Promise<object>, cancel: () => void }}
 */
export function uploadFileDirectly(file, session, onProgress, onRetrying, onPartCompleted) {
  switch (session.driver) {
    case "single_put":
      return uploadSinglePut(file, session, onProgress);
    case "multipart":
      return uploadMultipart(file, session, onProgress, onRetrying, onPartCompleted);
    case "mux_put":
      return uploadMuxChunked(file, session, onProgress, onRetrying);
    case "tus":
      return uploadTus(file, session, onProgress, onRetrying);
    default:
      return {
        promise: Promise.reject(new Error(`Unknown upload driver: ${session.driver}`)),
        cancel: () => {},
      };
  }
}

/** S3/Wasabi small file -- one XHR PUT with progress. (Mux no longer uses this -- see uploadMuxChunked -- since a multi-GB movie in one unretriable PUT is exactly what let a single network blip kill the whole transfer.) */
function uploadSinglePut(file, { upload_url, headers = {} }, onProgress) {
  const xhr = new XMLHttpRequest();
  let canceled = false;

  const promise = new Promise((resolve, reject) => {
    xhr.open("PUT", upload_url);

    Object.entries(headers).forEach(([key, value]) => {
      // Laravel's temporaryUploadUrl() may include a Host header, which
      // browsers refuse to set manually -- skip anything unsafe.
      if (key.toLowerCase() === "host") return;
      xhr.setRequestHeader(key, value);
    });

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({});
      } else {
        reject(new Error(`Upload failed (${xhr.status})`));
      }
    };
    xhr.onerror = () => {
      if (canceled) return; // abort() also fires onerror in some browsers
      reject(new Error("Network error during upload."));
    };
    xhr.onabort = () => reject(new UploadCanceledError());

    xhr.send(file);
  });

  return {
    promise,
    cancel: () => {
      canceled = true;
      xhr.abort();
    },
  };
}

/**
 * Mux direct upload, via Mux's own official UpChunk library instead of
 * a single raw PUT of the whole file. This is the fix for "a little
 * network shift cuts the upload": previously ANY blip anywhere in a
 * multi-gigabyte PUT failed the entire request, with nothing retried
 * automatically. UpChunk instead:
 *  - Sends the file in ~30MB chunks (Content-Range PUTs), so a failed
 *    chunk only costs that chunk, not the whole file.
 *  - Retries a failed chunk automatically (`attempts`/`delayBeforeAttempt`
 *    below) before ever surfacing an error.
 *  - Detects the browser going offline and PAUSES rather than failing,
 *    then automatically resumes when it comes back online -- exactly
 *    the "network goes very bad" case that used to just die.
 *  - `dynamicChunkSize` shrinks chunks on a slow connection and grows
 *    them on a fast one, rather than using one fixed size regardless
 *    of link quality.
 *
 * Caveat worth being honest about: none of this survives a full page
 * reload or the browser tab closing -- a brand new UpChunk instance
 * (e.g. after clicking "Retry" once this has given up, or reopening the
 * upload after a reload) starts that chunk sequence over from byte 0.
 * UpChunk's own resumability is about surviving blips *within one
 * continuous attempt*, not about resuming a fresh attempt from wherever
 * a previous one left off -- Mux's upload URL doesn't expose a way to
 * ask "how much do you already have" the way S3/Bunny's protocols do.
 */
function uploadMuxChunked(file, { upload_url }, onProgress, onRetrying) {
  let canceled = false;
  let rejectPromise;
  let upload;

  const promise = new Promise((resolve, reject) => {
    rejectPromise = reject;

    upload = UpChunk.createUpload({
      endpoint: upload_url,
      file,
      chunkSize: 30720, // KB (~30MB) -- UpChunk's unit is KB, not bytes
      dynamicChunkSize: true,
      // A weak/unstable connection is exactly the case this exists
      // for, so retry generously before ever giving up on a chunk --
      // combined with the offline/online pausing below, most real-world
      // "bad network" cases should never even reach a fatal error.
      attempts: 10,
      delayBeforeAttempt: 3, // seconds between retries of the same chunk
    });

    upload.on("progress", (e) => onProgress(Math.round(e.detail)));
    upload.on("attemptFailure", (e) => {
      onRetrying?.(
        `Network trouble uploading, retrying (${e.detail?.attemptsLeft ?? "?"} attempts left)…`,
      );
    });
    upload.on("offline", () => onRetrying?.("Connection lost -- will resume automatically once it's back."));
    upload.on("online", () => onRetrying?.("Back online, resuming…"));
    upload.on("error", (e) => {
      if (canceled) return; // abort() doesn't fire UpChunk's own error/success events -- settled in cancel() below
      reject(new Error(e.detail?.message || "Upload failed."));
    });
    upload.on("success", () => resolve({}));
  });

  return {
    promise,
    cancel: () => {
      if (canceled) return;
      canceled = true;
      upload?.abort();
      rejectPromise?.(new UploadCanceledError());
    },
  };
}

/**
 * S3/Wasabi large file -- one presigned PUT per part, uploaded with
 * limited concurrency so a dropped connection only costs one ~50MB
 * part, not the whole multi-gigabyte file. Collects ETags for the
 * backend to finalize with CompleteMultipartUpload.
 *
 * Each part retries on its own (PART_RETRY_ATTEMPTS, with backoff)
 * before ever failing the whole upload -- previously a single failed
 * part had zero retry and killed the entire transfer immediately,
 * which is exactly backwards from the point of using multipart at all.
 *
 * `alreadyCompletedParts` (from a previous, interrupted attempt at this
 * same upload_id -- see UploadManagerContext's retry handling) lets a
 * retry skip re-uploading parts that already succeeded, rather than
 * re-sending the whole file from scratch just because one part failed.
 */
function uploadMultipart(file, { parts, part_size, alreadyCompletedParts = [] }, onProgress, onRetrying, onPartCompleted) {
  const CONCURRENCY = 3;
  const PART_RETRY_ATTEMPTS = 6;
  const PART_RETRY_BASE_DELAY_MS = 1000; // 1s, 2s, 4s, 8s, 16s, 32s

  const completedByPartNumber = new Map(alreadyCompletedParts.map((p) => [p.part_number, p.etag]));
  const loadedByPart = new Array(parts.length).fill(0);
  const totalSize = file.size;
  const activeXhrs = new Set();
  let canceled = false;

  const reportProgress = () => {
    const loaded = loadedByPart.reduce((a, b) => a + b, 0);
    onProgress(Math.round((loaded / totalSize) * 100));
  };

  const results = new Array(parts.length);

  // Pre-fill anything already uploaded in a previous attempt so
  // progress starts from where it actually left off, not from 0%.
  parts.forEach((part, index) => {
    const etag = completedByPartNumber.get(part.part_number);
    if (etag) {
      results[index] = { part_number: part.part_number, etag };
      loadedByPart[index] = Math.min(part_size, file.size - (part.part_number - 1) * part_size);
    }
  });
  reportProgress();

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function uploadOnePartAttempt(part, index, chunk) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      activeXhrs.add(xhr);
      xhr.open("PUT", part.url);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          loadedByPart[index] = e.loaded;
          reportProgress();
        }
      };

      xhr.onload = () => {
        activeXhrs.delete(xhr);
        if (xhr.status >= 200 && xhr.status < 300) {
          loadedByPart[index] = chunk.size;
          reportProgress();
          // S3 returns the part's ETag in the response header, quoted.
          resolve(xhr.getResponseHeader("ETag"));
        } else {
          reject(new Error(`Part ${part.part_number} failed (${xhr.status})`));
        }
      };
      xhr.onerror = () => {
        activeXhrs.delete(xhr);
        if (canceled) return;
        reject(new Error(`Network error uploading part ${part.part_number}.`));
      };
      xhr.onabort = () => {
        activeXhrs.delete(xhr);
        reject(new UploadCanceledError());
      };

      xhr.send(chunk);
    });
  }

  async function uploadOnePart(part, index) {
    if (completedByPartNumber.has(part.part_number)) return; // resumed from a previous attempt

    const start = (part.part_number - 1) * part_size;
    const end = Math.min(start + part_size, file.size);
    const chunk = file.slice(start, end);

    for (let attempt = 1; attempt <= PART_RETRY_ATTEMPTS; attempt++) {
      if (canceled) throw new UploadCanceledError();
      try {
        const etag = await uploadOnePartAttempt(part, index, chunk);
        results[index] = { part_number: part.part_number, etag };
        onPartCompleted?.(part.part_number, etag);
        return;
      } catch (err) {
        if (err instanceof UploadCanceledError || canceled) throw err;
        if (attempt === PART_RETRY_ATTEMPTS) throw err;
        onRetrying?.(
          `Network trouble uploading part ${part.part_number}/${parts.length}, retrying (${PART_RETRY_ATTEMPTS - attempt} attempts left)…`,
        );
        loadedByPart[index] = 0; // that attempt's partial bytes don't count -- the retry resends the whole part
        reportProgress();
        await sleep(PART_RETRY_BASE_DELAY_MS * 2 ** (attempt - 1));
      }
    }
  }

  // Simple concurrency pool -- CONCURRENCY parts in flight at a time.
  let cursor = 0;
  async function worker() {
    while (cursor < parts.length) {
      if (canceled) return;
      const index = cursor++;
      await uploadOnePart(parts[index], index);
    }
  }

  const promise = Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, parts.length) }, worker),
  ).then(() => {
    if (canceled) throw new UploadCanceledError();
    return { parts: results };
  });

  return {
    promise,
    cancel: () => {
      canceled = true;
      activeXhrs.forEach((xhr) => xhr.abort());
    },
  };
}

/** Bunny Stream -- resumable TUS upload, the right fit for a multi-hour upload over an unreliable link. */
function uploadTus(file, { endpoint, headers }, onProgress, onRetrying) {
  let upload;
  let canceled = false;
  let rejectPromise;

  const promise = new Promise((resolve, reject) => {
    rejectPromise = reject;

    upload = new tus.Upload(file, {
      endpoint,
      headers,
      chunkSize: 50 * 1024 * 1024,
      // Generous on purpose -- this is specifically for the "network
      // goes very bad" case, where giving up after under a minute (the
      // previous [0,3000,5000,10000,20000] totaled ~38s) just meant one
      // more manual retry click for something that would have recovered
      // on its own with a bit more patience. ~4.5 minutes of total
      // retrying before finally giving up.
      retryDelays: [0, 3000, 5000, 10000, 20000, 30000, 60000, 60000, 60000, 60000],
      onShouldRetry: (err, retryAttempt, options) => {
        // Delegate to tus-js-client's own decision (still won't retry a
        // definite 4xx rejection, still checks navigator.onLine) --
        // this only adds visibility into automatic retries in progress,
        // it doesn't change which errors are considered retryable.
        const shouldRetry = tus.defaultOptions.onShouldRetry(err, retryAttempt, options);
        if (shouldRetry) {
          onRetrying?.(`Network trouble, retrying (attempt ${retryAttempt + 1}/${options.retryDelays.length})…`);
        }
        return shouldRetry;
      },
      metadata: { filetype: file.type, filename: file.name },
      onError: (error) => {
        if (canceled) return; // already settled by cancel() below
        reject(error);
      },
      onProgress: (bytesUploaded, bytesTotal) => {
        onProgress(Math.round((bytesUploaded / bytesTotal) * 100));
      },
      onSuccess: () => resolve({}),
    });

    // Resume a previous attempt for this exact file if the browser has
    // one cached (tus-js-client fingerprints by name+size+type+mtime) --
    // this is the whole point of TUS for a 3-hour upload. This also
    // means if the tab is closed mid-upload and the user re-picks the
    // *same* file later, tus-js-client will pick the transfer back up
    // from wherever it left off instead of starting at 0%.
    upload.findPreviousUploads().then((previous) => {
      if (previous.length) upload.resumeFromPreviousUpload(previous[0]);
      upload.start();
    });
  });

  return {
    promise,
    cancel: () => {
      if (canceled) return;
      canceled = true;
      // tus-js-client doesn't call onError after an explicit abort, so
      // settle the promise ourselves or it would hang forever.
      upload?.abort(true); // true = also delete the partial upload on the server
      rejectPromise?.(new UploadCanceledError());
    },
  };
}

export class UploadCanceledError extends Error {
  constructor() {
    super("Upload canceled.");
    this.name = "UploadCanceledError";
  }
}
