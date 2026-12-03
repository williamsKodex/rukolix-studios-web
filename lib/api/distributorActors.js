import { apiFetch } from "@/lib/api/client";

export function searchActors(search = "") {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return apiFetch(`/distributor/actors${qs}`);
}
