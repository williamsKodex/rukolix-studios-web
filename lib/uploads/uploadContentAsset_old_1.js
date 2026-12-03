import { initiateUpload, completeUpload } from "@/lib/api/distributorUploads";
import { uploadFileDirectly } from "@/lib/uploads/directUpload";

/**
 * The full three-call dance for attaching a video/trailer to an
 * already-created content row: ask the backend how to upload it, send
 * the bytes straight to the provider, then tell the backend it's done.
 *
 * @param {object} params
 * @param {"movie"|"series"|"reel"|"episode"} params.contentType
 * @param {number} params.contentId
 * @param {"video"|"trailer"} params.field
 * @param {File} params.file
 * @param {(percent: number) => void} [params.onProgress]
 * @returns {Promise<{provider: string}>}
 */
export async function uploadContentAsset({ contentType, contentId, field, file, onProgress }) {
  const { session, provider } = await initiateUpload({ contentType, contentId, field, file });
  const completionData = await uploadFileDirectly(file, session, (percent) => onProgress?.(percent));
  await completeUpload({ contentType, contentId, field, session, completionData });
  return { provider };
}
