import { apiFetch } from "@/lib/api/client";

/**
 * @returns {Promise<{
 *   totals: { titles: number, views: number, published: number, pending_review: number, draft: number, rejected: number },
 *   latest_title: object|null,
 *   top_title: object|null,
 *   days, by_status, by_type, attention, expiring_titles, needs_work, period, recent_activity,
 * }>}
 */
export function getDashboardSummary({ days } = {}) {
  return apiFetch(`/distributor/dashboard${days ? `?days=${days}` : ""}`);
}
