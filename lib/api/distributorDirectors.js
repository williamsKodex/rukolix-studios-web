import { apiFetch } from "@/lib/api/client";

export function searchDirectors(search = "") {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return apiFetch(`/distributor/directors${qs}`);
}
