import { apiFetch } from "@/lib/api/client";

export function listEpisodes(seriesId) {
  return apiFetch(`/distributor/series/${seriesId}/episodes`);
}

export function getEpisode(seriesId, episodeId) {
  return apiFetch(`/distributor/series/${seriesId}/episodes/${episodeId}`);
}

export function createEpisode(seriesId, formData) {
  return apiFetch(`/distributor/series/${seriesId}/episodes`, { method: "POST", body: formData });
}

export function updateEpisode(seriesId, episodeId, formData) {
  return apiFetch(`/distributor/series/${seriesId}/episodes/${episodeId}`, { method: "POST", body: formData });
}

export function deleteEpisode(seriesId, episodeId) {
  return apiFetch(`/distributor/series/${seriesId}/episodes/${episodeId}`, { method: "DELETE" });
}
