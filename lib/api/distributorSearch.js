import { apiFetch } from "@/lib/api/client";

/**
 * Searches everything in the distributor's own ecosystem -- content
 * (movies/series/reels/episodes), withdrawals, and notifications. Not
 * just their published catalog.
 */
export function searchEcosystem(query, limit = 8) {
  const params = new URLSearchParams({ q: query, limit: String(limit) });
  return apiFetch(`/distributor/search?${params.toString()}`);
}
