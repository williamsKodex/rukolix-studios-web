import { apiFetch } from "@/lib/api/client";

export function listGenres() {
  return apiFetch("/distributor/genres");
}

export function listTags() {
  return apiFetch("/distributor/tags");
}
