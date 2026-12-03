import { apiFetch } from "@/lib/api/client";

export function listReelCollectionItems(reelId) {
  return apiFetch(`/distributor/reels/${reelId}/collections`);
}

export function getReelCollectionItem(reelId, itemId) {
  return apiFetch(`/distributor/reels/${reelId}/collections/${itemId}`);
}

export function createReelCollectionItem(reelId, body) {
  return apiFetch(`/distributor/reels/${reelId}/collections`, { method: "POST", body });
}

export function updateReelCollectionItem(reelId, itemId, body) {
  return apiFetch(`/distributor/reels/${reelId}/collections/${itemId}`, { method: "POST", body });
}

export function deleteReelCollectionItem(reelId, itemId) {
  return apiFetch(`/distributor/reels/${reelId}/collections/${itemId}`, { method: "DELETE" });
}
