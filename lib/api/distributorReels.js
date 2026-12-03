import { apiFetch } from "@/lib/api/client";

export function listReels(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiFetch(`/distributor/reels${qs ? `?${qs}` : ""}`);
}

export function getReel(id) {
  return apiFetch(`/distributor/reels/${id}`);
}

export function createReel(formData) {
  return apiFetch("/distributor/reels", { method: "POST", body: formData });
}

export function updateReel(id, formData) {
  return apiFetch(`/distributor/reels/${id}`, { method: "POST", body: formData });
}

export function deleteReel(id) {
  return apiFetch(`/distributor/reels/${id}`, { method: "DELETE" });
}

export function publishReel(id) {
  return apiFetch(`/distributor/reels/${id}/publish`, { method: "POST" });
}

export function scheduleReel(id, scheduledAt) {
  return apiFetch(`/distributor/reels/${id}/schedule`, {
    method: "POST",
    body: { scheduled_at: scheduledAt },
  });
}

export function unpublishReel(id) {
  return apiFetch(`/distributor/reels/${id}/unpublish`, { method: "POST" });
}
