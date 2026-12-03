import { apiFetch } from "@/lib/api/client";

/**
 * @param {{type?: string, status?: string, page?: number}} filters
 */
export function listContentDetections(filters = {}) {
  const params = new URLSearchParams();
  if (filters.type) params.set("type", filters.type);
  if (filters.status) params.set("status", filters.status);
  if (filters.page) params.set("page", String(filters.page));

  const query = params.toString();
  return apiFetch(`/distributor/content-detections${query ? `?${query}` : ""}`);
}

export function getContentDetection(id) {
  return apiFetch(`/distributor/content-detections/${id}`);
}

export function disputeContentDetection(id, note) {
  return apiFetch(`/distributor/content-detections/${id}/dispute`, {
    method: "POST",
    body: { note },
  });
}
