import * as tus from "tus-js-client";

/**
 * Uploads a file straight to whichever provider the backend configured
 * (S3/Wasabi single PUT or multipart, Mux direct upload, Bunny Stream
 * TUS) -- the browser never sends the file body through the Next.js/
 * Laravel servers. `session` is exactly what
 * POST /distributor/uploads/initiate returned.
 *
 * @param {File} file
 * @param {object} session
 * @param {(percent: number) => void} onProgress
 * @returns {Promise<object>} completion_data to pass to /distributor/uploads/complete
 */
export function uploadFileDirectly(file, session, onProgress) {
  switch (session.driver) {
    case "single_put":
      return uploadSinglePut(file, session, onProgress);
    case "multipart":
      return uploadMultipart(file, session, onProgress);
    case "mux_put":
      return uploadSinglePut(file, { upload_url: session.upload_url }, onProgress);
    case "tus":
      return uploadTus(file, session, onProgress);
    default:
      return Promise.reject(new Error(`Unknown upload driver: ${session.driver}`));
  }
}

/** S3/Wasabi small file, or a Mux direct-upload URL -- one XHR PUT with progress. */
function uploadSinglePut(file, { upload_url, headers = {} }, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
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
    xhr.onerror = () => reject(new Error("Network error during upload."));

    xhr.send(file);
  });
}

/**
 * S3/Wasabi large file -- one presigned PUT per part, uploaded with
 * limited concurrency so a dropped connection only costs one ~50MB
 * part, not the whole multi-gigabyte file. Collects ETags for the
 * backend to finalize with CompleteMultipartUpload.
 */
async function uploadMultipart(file, { parts, part_size }, onProgress) {
  const CONCURRENCY = 3;
  const loadedByPart = new Array(parts.length).fill(0);
  const totalSize = file.size;

  const reportProgress = () => {
    const loaded = loadedByPart.reduce((a, b) => a + b, 0);
    onProgress(Math.round((loaded / totalSize) * 100));
  };

  const results = new Array(parts.length);

  async function uploadOnePart(part, index) {
    const start = (part.part_number - 1) * part_size;
    const end = Math.min(start + part_size, file.size);
    const chunk = file.slice(start, end);

    const etag = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", part.url);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          loadedByPart[index] = e.loaded;
          reportProgress();
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          loadedByPart[index] = chunk.size;
          reportProgress();
          // S3 returns the part's ETag in the response header, quoted.
          resolve(xhr.getResponseHeader("ETag"));
        } else {
          reject(new Error(`Part ${part.part_number} failed (${xhr.status})`));
        }
      };
      xhr.onerror = () => reject(new Error(`Network error uploading part ${part.part_number}.`));

      xhr.send(chunk);
    });

    results[index] = { part_number: part.part_number, etag };
  }

  // Simple concurrency pool -- CONCURRENCY parts in flight at a time.
  let cursor = 0;
  async function worker() {
    while (cursor < parts.length) {
      const index = cursor++;
      await uploadOnePart(parts[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, parts.length) }, worker));

  return { parts: results };
}

/** Bunny Stream -- resumable TUS upload, the right fit for a multi-hour upload over an unreliable link. */
function uploadTus(file, { endpoint, headers }, onProgress) {
  return new Promise((resolve, reject) => {
    const upload = new tus.Upload(file, {
      endpoint,
      headers,
      chunkSize: 50 * 1024 * 1024,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      metadata: { filetype: file.type, filename: file.name },
      onError: (error) => reject(error),
      onProgress: (bytesUploaded, bytesTotal) => {
        onProgress(Math.round((bytesUploaded / bytesTotal) * 100));
      },
      onSuccess: () => resolve({}),
    });

    // Resume a previous attempt for this exact file if the browser has
    // one cached (tus-js-client fingerprints by name+size+type+mtime) --
    // this is the whole point of TUS for a 3-hour upload.
    upload.findPreviousUploads().then((previous) => {
      if (previous.length) upload.resumeFromPreviousUpload(previous[0]);
      upload.start();
    });
  });
}
