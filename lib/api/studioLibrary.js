import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

/** Turn a filters object into a query string, skipping empty values. */
function query(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    qs.set(k, Array.isArray(v) ? v.join(",") : String(v));
  });
  const s = qs.toString();
  return s ? `?${s}` : "";
}

/** One page of the library (all types), plus status counts. */
export function getLibrary(params = {}) {
  return apiFetch(`/distributor/library${query(params)}`);
}

export function getLibraryOptions() {
  return apiFetch("/distributor/library/options");
}

/**
 * Apply submit | unpublish | archive | restore to several titles.
 * items: [{ type: "movie" | "series" | "reel", id }]
 */
export function bulkAction(action, items) {
  return apiFetch("/distributor/library/bulk", { method: "POST", body: { action, items } });
}

/** Status explanation, completeness, imports and recent history for one title. */
export function getTitleOverview(type, id) {
  return apiFetch(`/distributor/library/${type}/${id}`);
}

export function getTitleActivity(type, id, { page = 1, kind } = {}) {
  return apiFetch(`/distributor/library/${type}/${id}/activity${query({ page, kind })}`);
}

export function getUploadHistory() {
  return apiFetch("/distributor/library/uploads");
}

/** Download the filtered catalogue as CSV (needs the auth header, so it goes through fetch). */
export async function exportLibraryCsv(params = {}) {
  const res = await fetch(`${API_BASE_URL}/distributor/library/export${query(params)}`, {
    headers: { Authorization: `Bearer ${getToken()}`, Accept: "text/csv" },
  });
  if (!res.ok) throw new Error(res.status === 429 ? "Too many exports. Try again in a minute." : "Couldn't export your catalogue.");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = `rukolix-catalogue-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* Studios Phase 4: delivery */

/** Technical checks for a title and its episodes/shorts, with counts per status. */
export function getTitleChecks(type, id) {
  return apiFetch(`/distributor/library/${type}/${id}/checks`);
}

/** Check every file of a title again (queued). */
export function recheckTitle(type, id) {
  return apiFetch(`/distributor/library/${type}/${id}/checks`, { method: "POST" });
}

/** What Rukolix accepts: video, audio, artwork and subtitle requirements. */
export function getDeliverySpecs() {
  return apiFetch("/distributor/delivery-specs");
}
