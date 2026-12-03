import { apiFetch } from "@/lib/api/client";

/**
 * @param {string} range - "today"|"7d"|"28d"|"90d"|"1y"|"custom"
 * @param {{from?: string, to?: string}} custom - only used when range === "custom"
 */
export function getRevenueSummary(range = "28d", custom = {}) {
  const params = new URLSearchParams({ range });
  if (range === "custom") {
    if (custom.from) params.set("from", custom.from);
    if (custom.to) params.set("to", custom.to);
  }
  return apiFetch(`/distributor/revenue?${params.toString()}`);
}
