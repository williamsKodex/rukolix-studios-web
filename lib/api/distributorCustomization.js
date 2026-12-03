import { apiFetch } from "@/lib/api/client";

export function getCustomization() {
  return apiFetch("/distributor/customization");
}

/**
 * @param {{
 *   company_name?: string,
 *   bio?: string,
 *   website?: string,
 *   watermark_enabled?: boolean,
 *   featured_content_type?: "movie"|"series"|"",
 *   featured_content_id?: number|string,
 *   logo?: File,
 *   banner?: File,
 *   watermark?: File,
 * }} fields
 */
export function updateCustomization(fields) {
  const formData = new FormData();

  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined) return;
    if (value instanceof File) {
      formData.append(key, value);
    } else if (typeof value === "boolean") {
      formData.append(key, value ? "1" : "0");
    } else if (value !== null) {
      formData.append(key, value);
    } else {
      formData.append(key, "");
    }
  });

  return apiFetch("/distributor/customization", {
    method: "POST",
    body: formData,
  });
}
