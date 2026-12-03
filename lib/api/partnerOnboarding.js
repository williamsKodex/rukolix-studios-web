import { apiFetch, apiUpload } from "@/lib/api/client";

/**
 * Studio partner onboarding (creators and distributors).
 * Every write answers with the full onboarding state: { data: state }.
 * Payout accounts use the existing wallet API (lib/api/distributorWallet).
 */

export function getOnboarding() {
  return apiFetch("/studio/onboarding");
}

export function setPartnerType(partnerType) {
  return apiFetch("/studio/onboarding/category", { method: "POST", body: { partner_type: partnerType } });
}

export function checkSlug(slug) {
  return apiFetch(`/studio/onboarding/slug?slug=${encodeURIComponent(slug)}`);
}

/**
 * @param {{name, slug, categories: string[], languages: string[], country, bio, avatar?: File, banner?: File}} brand
 * @param {{onProgress?: Function, signal?: AbortSignal}} [opts]
 */
export function saveBrand(brand, opts = {}) {
  const fd = new FormData();
  fd.append("name", brand.name || "");
  fd.append("slug", brand.slug || "");
  fd.append("country", brand.country || "");
  fd.append("bio", brand.bio || "");
  (brand.categories || []).forEach((c) => fd.append("categories[]", c));
  (brand.languages || []).forEach((l) => fd.append("languages[]", l));
  if (brand.avatar) fd.append("avatar", brand.avatar);
  if (brand.banner) fd.append("banner", brand.banner);
  return apiUpload("/studio/onboarding/brand", fd, opts);
}

/**
 * Save a verification stage. Plain values, arrays (`territories[]`), objects
 * (`links[youtube]`) and File values (documents) are all encoded as form data.
 * @param {"identity"|"business"|"portfolio"|"rights"} stage
 * @param {{onProgress?: Function, signal?: AbortSignal}} [opts]  upload progress, when files are sent
 */
export function saveStage(stage, fields, files = {}, submit = false, opts = {}) {
  const fd = new FormData();
  Object.entries(fields || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((v) => fd.append(`${key}[]`, v));
    } else if (typeof value === "object") {
      Object.entries(value).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") fd.append(`${key}[${k}]`, v);
      });
    } else if (typeof value === "boolean") {
      fd.append(key, value ? "1" : "0");
    } else {
      fd.append(key, value);
    }
  });
  Object.entries(files || {}).forEach(([key, file]) => file && fd.append(key, file));
  if (submit) fd.append("submit", "1");
  const hasFiles = Object.values(files || {}).some(Boolean);
  return hasFiles
    ? apiUpload(`/studio/onboarding/${stage}`, fd, opts)
    : apiFetch(`/studio/onboarding/${stage}`, { method: "POST", body: fd });
}

export function acceptAgreement(signedName) {
  return apiFetch("/studio/onboarding/agreement", {
    method: "POST",
    body: { signed_name: signedName, agree: true },
  });
}

/** @param {"skip"|"done"} action */
export function recordPayoutStep(action) {
  return apiFetch("/studio/onboarding/payout", { method: "POST", body: { action } });
}

/** Downloads the catalog CSV template with the session token. */
export async function downloadCatalogTemplate() {
  const { getToken } = await import("@/lib/auth/token");
  const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  const res = await fetch(`${base}/studio/onboarding/catalog-template`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Couldn't download the template.");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = "rukolix-catalog-template.csv";
  a.click();
  URL.revokeObjectURL(url);
}
