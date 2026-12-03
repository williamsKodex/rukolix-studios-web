import { apiFetch } from "@/lib/api/client";

export function listSeries(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiFetch(`/distributor/series${qs ? `?${qs}` : ""}`);
}

export function getSeries(id) {
  return apiFetch(`/distributor/series/${id}`);
}

export function createSeries(formData) {
  return apiFetch("/distributor/series", { method: "POST", body: formData });
}

export function updateSeries(id, formData) {
  return apiFetch(`/distributor/series/${id}`, { method: "POST", body: formData });
}

export function deleteSeries(id) {
  return apiFetch(`/distributor/series/${id}`, { method: "DELETE" });
}

export function publishSeries(id) {
  return apiFetch(`/distributor/series/${id}/publish`, { method: "POST" });
}

export function scheduleSeries(id, scheduledAt) {
  return apiFetch(`/distributor/series/${id}/schedule`, {
    method: "POST",
    body: { scheduled_at: scheduledAt },
  });
}

export function unpublishSeries(id) {
  return apiFetch(`/distributor/series/${id}/unpublish`, { method: "POST" });
}
