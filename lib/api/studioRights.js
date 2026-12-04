import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

function query(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    qs.set(k, String(v));
  });
  const s = qs.toString();
  return s ? `?${s}` : "";
}

/** Rights matrix: one row per title with its rights state, plus counts. */
export function getRightsMatrix(params = {}) {
  return apiFetch(`/distributor/rights${query(params)}`);
}

export function getRightsOptions() {
  return apiFetch("/distributor/rights/options");
}

export function getRightsRequests() {
  return apiFetch("/distributor/rights/requests");
}

/** Active contract, open draft, versions, requests and warnings for one title. */
export function getTitleRights(type, id) {
  return apiFetch(`/distributor/rights/${type}/${id}`);
}

/**
 * Create or update the title's draft contract. `files` are File objects
 * added as documents[]. Arrays go as field[] entries.
 */
export function saveRightsDraft(type, id, fields, files = []) {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => {
    if (v === undefined) return;
    if (Array.isArray(v)) {
      if (v.length === 0) fd.append(k, "");
      v.forEach((item) => fd.append(`${k}[]`, item));
    } else if (typeof v === "boolean") {
      fd.append(k, v ? "1" : "0");
    } else {
      fd.append(k, v === null ? "" : String(v));
    }
  });
  files.forEach((f) => fd.append("documents[]", f));
  return apiFetch(`/distributor/rights/${type}/${id}`, { method: "POST", body: fd });
}

export function submitRights(contractId) {
  return apiFetch(`/distributor/rights/contracts/${contractId}/submit`, { method: "POST" });
}

export function deleteRightsDraft(contractId) {
  return apiFetch(`/distributor/rights/contracts/${contractId}`, { method: "DELETE" });
}

export function removeRightsDocument(contractId, docId) {
  return apiFetch(`/distributor/rights/contracts/${contractId}/documents/${docId}`, { method: "DELETE" });
}

/** type: renewal | amendment | withdrawal. proposed: changed terms (amendment) or { ends_at } (renewal). */
export function openRightsRequest(contractId, { type, message, proposed = {}, effectiveDate, files = [] }) {
  const fd = new FormData();
  fd.append("type", type);
  fd.append("message", message);
  if (effectiveDate) fd.append("effective_date", effectiveDate);
  Object.entries(proposed).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    if (Array.isArray(v)) v.forEach((item) => fd.append(`proposed[${k}][]`, item));
    else if (typeof v === "boolean") fd.append(`proposed[${k}]`, v ? "1" : "0");
    else fd.append(`proposed[${k}]`, String(v));
  });
  files.forEach((f) => fd.append("documents[]", f));
  return apiFetch(`/distributor/rights/contracts/${contractId}/requests`, { method: "POST", body: fd });
}

export function cancelRightsRequest(requestId) {
  return apiFetch(`/distributor/rights/requests/${requestId}/cancel`, { method: "POST" });
}

/** Field errors from a 422 (Laravel's `errors` object), as { field: "first message" }. */
export function fieldErrorsOf(err) {
  const errors = err?.data?.errors || err?.fieldErrors || {};
  return Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : String(v)]));
}

async function download(path, fallbackName) {
  const res = await fetch(`${API_BASE_URL}${path}`, { headers: { Authorization: `Bearer ${getToken()}` } });
  if (!res.ok) throw new Error(res.status === 429 ? "Too many downloads. Try again in a minute." : "Couldn't download the file.");
  const disposition = res.headers.get("content-disposition") || "";
  const match = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = match ? decodeURIComponent(match[1]) : fallbackName;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadRightsDocument(contractId, doc) {
  return download(`/distributor/rights/contracts/${contractId}/documents/${doc.id}`, doc.name || "document");
}

export function exportRightsCsv() {
  return download("/distributor/rights/export", `rukolix-rights-${new Date().toISOString().slice(0, 10)}.csv`);
}
