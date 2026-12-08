import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

/*
 * Studios Phase 8: AI assistants, AI video, subtitle and artwork workspaces,
 * bulk catalogue import and the reports centre. The backend enforces every
 * permission; the Studio only uses them to shape what it shows.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const qs = (params = {}) => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined && v !== false));
  const s = new URLSearchParams(clean).toString();
  return s ? `?${s}` : "";
};

// ---- AI assistants ----
export const getAiStatus = () => apiFetch("/studio/ai/status");
export const suggestMetadata = (type, id, focus = []) => apiFetch(`/studio/ai/metadata/${type}/${id}`, { method: "POST", body: { focus } });
export const explainQuality = (type, id) => apiFetch(`/studio/ai/quality/${type}/${id}`, { method: "POST" });
export const askAnalytics = (question) => apiFetch("/studio/ai/analytics", { method: "POST", body: { question } });
export const getExtractions = (params = {}) => apiFetch(`/studio/ai/extractions${qs(params)}`);
export const extractDocument = (body) => apiFetch("/studio/ai/extractions", { method: "POST", body });
export const reviewExtraction = (id, decision, note) =>
  apiFetch(`/studio/ai/extractions/${id}/review`, { method: "POST", body: { decision, note } });

// ---- AI video ----
export const getAiVideoOptions = () => apiFetch("/studio/ai-video/options");
export const getAiVideos = (params = {}) => apiFetch(`/studio/ai-video${qs(params)}`);
export const getAiVideo = (id) => apiFetch(`/studio/ai-video/${id}`);
export const createAiVideo = (formData) => apiFetch("/studio/ai-video", { method: "POST", body: formData });
export const enhanceVideoPrompt = (body) => apiFetch("/studio/ai-video/enhance", { method: "POST", body });
export const favoriteAiVideo = (id, favorite) => apiFetch(`/studio/ai-video/${id}`, { method: "PATCH", body: { favorite } });
export const deleteAiVideo = (id) => apiFetch(`/studio/ai-video/${id}`, { method: "DELETE" });
export const publishAiVideo = (id, body) => apiFetch(`/studio/ai-video/${id}/publish`, { method: "POST", body });
export const getAiVideoCredits = (page = 1) => apiFetch(`/studio/ai-video/credits${qs({ page })}`);
export const buyAiVideoCredits = (body) => apiFetch("/studio/ai-video/credits/purchase", { method: "POST", body });
// Script to video: a script drafted by AI into episodes and scenes, reviewed, then generated.
export const getScriptProjects = (page = 1) => apiFetch(`/studio/ai-video/scripts${qs({ page })}`);
export const getScriptProject = (id) => apiFetch(`/studio/ai-video/scripts/${id}`);
export const createScriptProject = (formData) => apiFetch("/studio/ai-video/scripts", { method: "POST", body: formData });
export const updateScriptProject = (id, body) => apiFetch(`/studio/ai-video/scripts/${id}`, { method: "PATCH", body });
export const replanScriptProject = (id, body = {}) => apiFetch(`/studio/ai-video/scripts/${id}/replan`, { method: "POST", body });
export const generateScriptProject = (id) => apiFetch(`/studio/ai-video/scripts/${id}/generate`, { method: "POST" });
export const cancelScriptProject = (id) => apiFetch(`/studio/ai-video/scripts/${id}/cancel`, { method: "POST" });
export const publishScriptProject = (id, body) => apiFetch(`/studio/ai-video/scripts/${id}/publish`, { method: "POST", body });
export const deleteScriptProject = (id) => apiFetch(`/studio/ai-video/scripts/${id}`, { method: "DELETE" });
// Continue a project that stopped part-way (only missing scenes are charged); reuse one as a new editable copy.
export const resumeScriptProject = (id) => apiFetch(`/studio/ai-video/scripts/${id}/resume`, { method: "POST" });
export const duplicateScriptProject = (id) => apiFetch(`/studio/ai-video/scripts/${id}/duplicate`, { method: "POST" });
// Gallery videos (in order) -> a new draft reel collection.
export const collectAiVideos = (body) => apiFetch("/studio/ai-video/collections", { method: "POST", body });

// ---- Subtitles ----
export const getSubtitleWorkspace = (params = {}) => apiFetch(`/studio/subtitles${qs(params)}`);
export const previewSubtitle = (type, id, lang) => apiFetch(`/studio/subtitles/${type}/${id}/${encodeURIComponent(lang)}`);
export const uploadSubtitle = (type, id, formData) => apiFetch(`/studio/subtitles/${type}/${id}`, { method: "POST", body: formData });
export const markSubtitleReviewed = (type, id, lang) =>
  apiFetch(`/studio/subtitles/${type}/${id}/${encodeURIComponent(lang)}/review`, { method: "POST" });
export const removeSubtitle = (type, id, lang) => apiFetch(`/studio/subtitles/${type}/${id}/${encodeURIComponent(lang)}`, { method: "DELETE" });

// ---- Artwork ----
export const getArtworkWorkspace = (params = {}) => apiFetch(`/studio/artwork${qs(params)}`);
export const replaceArtwork = (type, id, asset, formData) => apiFetch(`/studio/artwork/${type}/${id}/${asset}`, { method: "POST", body: formData });
export const revertArtwork = (type, id, asset, versionId, previous = false) =>
  apiFetch(`/studio/artwork/${type}/${id}/${asset}/revert`, { method: "POST", body: { version_id: versionId, previous } });
export const getAssetHistory = (type, id, asset) => apiFetch(`/studio/assets/${type}/${id}/history${qs({ asset })}`);

// ---- Bulk import ----
export const getImportOptions = () => apiFetch("/studio/import/options");
export const getImports = () => apiFetch("/studio/imports");
export const getImport = (id, params = {}) => apiFetch(`/studio/imports/${id}${qs(params)}`);
export const uploadImport = (formData) => apiFetch("/studio/imports", { method: "POST", body: formData });
export const saveImportMapping = (id, mapping) => apiFetch(`/studio/imports/${id}/mapping`, { method: "PUT", body: { mapping } });
export const startImport = (id, retryFailed = false) =>
  apiFetch(`/studio/imports/${id}/start`, { method: "POST", body: { retry_failed: retryFailed } });
export const downloadImportTemplate = (type, format) => download(`/studio/import/template/${type}?format=${format}`, `rukolix-${type}-template.${format}`);
export const downloadImportProblems = (id) => download(`/studio/imports/${id}/problems`, `rukolix-import-${id}-problems.csv`);

// ---- Reports ----
export const getReports = () => apiFetch("/studio/reports");
export const requestReport = (body) => apiFetch("/studio/reports", { method: "POST", body });
export const downloadReport = (id, name) => download(`/studio/reports/${id}/download`, name || "report");

/** Downloads a file from an authenticated GET endpoint. */
async function download(path, fallbackName) {
  const res = await fetch(`${API_BASE_URL}${path}`, { headers: { Authorization: `Bearer ${getToken()}`, Accept: "*/*" } });
  if (!res.ok) {
    throw new Error(res.status === 410 ? "This file has expired. Create it again." : res.status === 404 ? "This file is not available." : "Couldn't download the file.");
  }
  const name = /filename="?([^";]+)"?/.exec(res.headers.get("content-disposition") || "")?.[1] || fallbackName;
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
