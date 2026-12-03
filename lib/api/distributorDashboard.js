import { apiFetch } from "@/lib/api/client";

/**
 * @returns {Promise<{
 *   totals: { titles: number, views: number, published: number, pending_review: number, draft: number, rejected: number },
 *   latest_title: object|null,
 *   top_title: object|null,
 * }>}
 */
export function getDashboardSummary() {
  return apiFetch("/distributor/dashboard");
}
