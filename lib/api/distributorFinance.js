import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

/* Studios Phase 6: Earn and finance (read-only; money moves through distributorWallet.js). */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export function getFinanceOverview() {
  return apiFetch("/distributor/finance/overview");
}

export function getStatement({ from, to, kind }) {
  return apiFetch(`/distributor/finance/statement?${new URLSearchParams({ from, to, kind })}`);
}

export function getPayoutInfo() {
  return apiFetch("/distributor/finance/payouts");
}

export function getPayoutHistory(page = 1) {
  return apiFetch(`/distributor/finance/withdrawals?page=${page}`);
}

export function getFinanceActivity(page = 1) {
  return apiFetch(`/distributor/finance/activity?page=${page}`);
}

/** Downloads a file from an authenticated GET endpoint. */
async function download(path, fallbackName) {
  const res = await fetch(`${API_BASE_URL}${path}`, { headers: { Authorization: `Bearer ${getToken()}`, Accept: "*/*" } });
  if (!res.ok) throw new Error(res.status === 429 ? "Too many downloads. Try again in a minute." : "Couldn't download the file.");
  const name = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") || "")?.[1] || fallbackName;
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportStatement({ from, to, kind }, format) {
  return download(`/distributor/finance/statement/export?${new URLSearchParams({ from, to, kind, format })}`, `rukolix-statement.${format}`);
}

export function downloadReceipt(reference) {
  return download(`/distributor/finance/withdrawals/${encodeURIComponent(reference)}/receipt`, `rukolix-receipt-${reference}.pdf`);
}
