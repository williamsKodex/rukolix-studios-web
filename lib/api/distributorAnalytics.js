import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export function getCatalogAnalytics(days = 30) {
  return apiFetch(`/distributor/analytics?days=${days}`);
}

export function getTitleAnalytics(type, id, days = 30) {
  return apiFetch(`/distributor/analytics/${type}/${id}?days=${days}`);
}

/* Studios Phase 5: advanced analytics */

function periodQuery({ days, from, to } = {}) {
  const qs = new URLSearchParams();
  if (from && to) {
    qs.set("from", from);
    qs.set("to", to);
  } else if (days) {
    qs.set("days", String(days));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

/** Catalogue performance for a period, with the previous period of equal length. */
export function getAnalyticsOverview(period) {
  return apiFetch(`/distributor/analytics/overview${periodQuery(period)}`);
}

/** One title, with seasons and episodes for a series. */
export function getTitleReport(type, id, period) {
  return apiFetch(`/distributor/analytics/title/${type}/${id}${periodQuery(period)}`);
}

export function getAnalyticsInsights() {
  return apiFetch("/distributor/analytics/insights");
}

export function getAnalyticsOptions() {
  return apiFetch("/distributor/analytics/options");
}

export function runReport(definition) {
  return apiFetch("/distributor/analytics/report", { method: "POST", body: definition });
}

export function listSavedReports() {
  return apiFetch("/distributor/analytics/reports");
}

export function saveReport({ id, name, config, schedule, scheduleEmail }) {
  return apiFetch(`/distributor/analytics/reports${id ? `/${id}` : ""}`, {
    method: id ? "PUT" : "POST",
    body: { name, config, schedule: schedule || null, schedule_email: scheduleEmail || null },
  });
}

export function deleteSavedReport(id) {
  return apiFetch(`/distributor/analytics/reports/${id}`, { method: "DELETE" });
}

/** Download a report as CSV or XLSX (needs the auth header, so it goes through fetch). */
export async function exportReport(definition, format, name) {
  const res = await fetch(`${API_BASE_URL}/distributor/analytics/report/export`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json", Accept: "*/*" },
    body: JSON.stringify({ ...definition, format, name }),
  });
  if (!res.ok) throw new Error(res.status === 429 ? "Too many exports. Try again in a minute." : "Couldn't export the report.");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = `rukolix-report-${new Date().toISOString().slice(0, 10)}.${format}`;
  a.click();
  URL.revokeObjectURL(url);
}
