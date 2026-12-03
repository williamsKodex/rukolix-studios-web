import { apiFetch } from "@/lib/api/client";

export function listMovies(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiFetch(`/distributor/content${qs ? `?${qs}` : ""}`);
}

export function getMovie(id) {
  return apiFetch(`/distributor/content/${id}`);
}

export function createMovie(formData) {
  return apiFetch("/distributor/content", { method: "POST", body: formData });
}

export function updateMovie(id, formData) {
  return apiFetch(`/distributor/content/${id}`, { method: "POST", body: formData });
}

export function deleteMovie(id) {
  return apiFetch(`/distributor/content/${id}`, { method: "DELETE" });
}

export function publishMovie(id) {
  return apiFetch(`/distributor/content/${id}/publish`, { method: "POST" });
}

export function scheduleMovie(id, scheduledAt) {
  return apiFetch(`/distributor/content/${id}/schedule`, {
    method: "POST",
    body: { scheduled_at: scheduledAt },
  });
}

export function unpublishMovie(id) {
  return apiFetch(`/distributor/content/${id}/unpublish`, { method: "POST" });
}
