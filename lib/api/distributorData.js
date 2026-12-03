import { apiFetch } from "./client";

export function getDistributorData() {
  return apiFetch("/distributor/data", { auth: false });
}
