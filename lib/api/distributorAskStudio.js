import { apiFetch } from "@/lib/api/client";

/**
 * Returns { signed_url, studio_token }. studio_token must be passed as
 * a dynamicVariables entry when starting the ElevenLabs conversation --
 * that's how our backend's tool webhook knows which distributor is
 * asking (see DistributorElevenLabsController on the backend).
 */
export function getAskStudioSignedUrl() {
  return apiFetch("/distributor/ai/signed-url");
}
