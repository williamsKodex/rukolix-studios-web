import { getToken, clearToken } from "@/lib/auth/token";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/**
 * Thin wrapper around fetch for the distributor-facing API:
 *  - prefixes NEXT_PUBLIC_API_URL
 *  - attaches the Sanctum bearer token when present
 *  - sends JSON bodies as JSON, leaves FormData (file uploads) alone
 *  - throws ApiError with the parsed error payload on non-2xx responses
 *  - on a 401, clears the stored token so the next protected-route
 *    check redirects to login instead of looping on a dead token
 */
export async function apiFetch(path, { method = "GET", body, headers = {}, auth = true } = {}) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const finalHeaders = {
    Accept: "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...headers,
  };

  if (auth) {
    const token = getToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: finalHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    if (response.status === 401) {
      clearToken();
    }

    const rawError = data?.error;
    const isFieldErrors = rawError && typeof rawError === "object";

    const message = isFieldErrors
      ? Object.values(rawError).flat()[0] || "Validation failed"
      : rawError || data?.message || `Request failed with status ${response.status}`;

    const error = new ApiError(
      typeof message === "string" ? message : "Request failed",
      response.status,
      data
    );
    error.fieldErrors = isFieldErrors ? rawError : null;
    throw error;
  }

  return data;
}

/**
 * Multipart upload with progress (fetch can't report upload progress).
 * Same contract as apiFetch: resolves with the parsed JSON, throws ApiError
 * (with .fieldErrors) on non-2xx, clears the token on 401.
 *
 * @param {string} path
 * @param {FormData} formData
 * @param {{method?: string, onProgress?: (p: {loaded: number, total: number, percent: number}) => void, signal?: AbortSignal}} [opts]
 */
export function apiUpload(path, formData, { method = "POST", onProgress, signal } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, `${API_BASE_URL}${path}`);
    xhr.setRequestHeader("Accept", "application/json");
    const token = getToken();
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);

    if (onProgress) {
      xhr.upload.onprogress = (e) => {
        if (!e.lengthComputable) return;
        onProgress({ loaded: e.loaded, total: e.total, percent: Math.round((e.loaded / e.total) * 100) });
      };
    }

    xhr.onload = () => {
      let data = null;
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        data = null;
      }
      if (xhr.status >= 200 && xhr.status < 300) return resolve(data);

      if (xhr.status === 401) clearToken();
      const rawError = data?.error;
      const isFieldErrors = rawError && typeof rawError === "object";
      const message = isFieldErrors
        ? Object.values(rawError).flat()[0] || "Validation failed"
        : rawError ||
          data?.message ||
          (xhr.status === 413 ? "That file is too large for the server." : `Request failed with status ${xhr.status}`);
      const error = new ApiError(typeof message === "string" ? message : "Request failed", xhr.status, data);
      error.fieldErrors = isFieldErrors ? rawError : null;
      reject(error);
    };
    xhr.onerror = () => reject(new ApiError("Network error — check your connection and try again.", 0, null));
    xhr.onabort = () => reject(new ApiError("Upload cancelled.", 0, null));
    if (signal) signal.addEventListener("abort", () => xhr.abort());

    xhr.send(formData);
  });
}
