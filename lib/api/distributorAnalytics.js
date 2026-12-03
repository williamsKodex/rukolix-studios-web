import { apiFetch } from "@/lib/api/client";

export function getCatalogAnalytics(days = 30) {
  return apiFetch(`/distributor/analytics?days=${days}`);
}

export function getTitleAnalytics(type, id, days = 30) {
  return apiFetch(`/distributor/analytics/${type}/${id}?days=${days}`);
}
