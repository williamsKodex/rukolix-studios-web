import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

/*
 * Studios Phase 7: team and permissions, security and audit, notification
 * preferences, support centre and document vault. The backend enforces every
 * permission; the Studio only uses them to shape what it shows.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

// ---- Team ----
export const getTeam = () => apiFetch("/studio/team");
export const inviteMember = (body) => apiFetch("/studio/team", { method: "POST", body });
export const updateMember = (id, body) => apiFetch(`/studio/team/${id}`, { method: "PATCH", body });
export const resendInvite = (id) => apiFetch(`/studio/team/${id}/resend`, { method: "POST" });
export const removeMember = (id) => apiFetch(`/studio/team/${id}`, { method: "DELETE" });
export const changeMyPassword = (body) => apiFetch("/studio/team/me/password", { method: "POST", body });

// ---- Invitations (public) ----
export const getInvitation = (token) => apiFetch(`/studio/invitations/${encodeURIComponent(token)}`, { auth: false });
export const acceptInvitation = (token, body) =>
  apiFetch(`/studio/invitations/${encodeURIComponent(token)}/accept`, { method: "POST", body, auth: false });

// ---- Security and audit ----
export const getLogins = (page = 1) => apiFetch(`/studio/security/logins?page=${page}`);
export const getSessions = () => apiFetch("/studio/security/sessions");
export const revokeSession = (id) => apiFetch(`/studio/security/sessions/${id}`, { method: "DELETE" });
export const getAudit = ({ page = 1, source = "" } = {}) =>
  apiFetch(`/studio/audit?${new URLSearchParams({ page, ...(source ? { source } : {}) })}`);

// ---- Notifications ----
export const getNotificationPreferences = () => apiFetch("/studio/notifications/preferences");
export const saveNotificationPreferences = (preferences) =>
  apiFetch("/studio/notifications/preferences", { method: "PUT", body: { preferences } });
export const getNotifications = ({ page = 1, group = "" } = {}) =>
  apiFetch(`/distributor/notifications?${new URLSearchParams({ page, ...(group ? { group } : {}) })}`);
export const markNotificationRead = (id) => apiFetch(`/distributor/notifications/${id}/read`, { method: "POST" });
export const markAllNotificationsRead = () => apiFetch("/distributor/notifications/read-all", { method: "POST" });

// ---- Support ----
export const getSupportOptions = () => apiFetch("/studio/support/options");
export const getTickets = ({ status = "", page = 1 } = {}) =>
  apiFetch(`/studio/support/tickets?${new URLSearchParams({ page, ...(status ? { status } : {}) })}`);
export const getTicket = (id) => apiFetch(`/studio/support/tickets/${id}`);
export const openTicket = (formData) => apiFetch("/studio/support/tickets", { method: "POST", body: formData });
export const replyToTicket = (id, formData) => apiFetch(`/studio/support/tickets/${id}/messages`, { method: "POST", body: formData });
export const closeTicket = (id) => apiFetch(`/studio/support/tickets/${id}/close`, { method: "POST" });
export const reopenTicket = (id) => apiFetch(`/studio/support/tickets/${id}/reopen`, { method: "POST" });
export const downloadTicketAttachment = (ticketId, messageId, index, name) =>
  download(`/studio/support/tickets/${ticketId}/attachments/${messageId}/${index}`, name);

// ---- Documents ----
export const getDocuments = (params = {}) => apiFetch(`/studio/documents?${new URLSearchParams(params)}`);
export const getDocument = (id) => apiFetch(`/studio/documents/${id}`);
export const uploadDocument = (formData) => apiFetch("/studio/documents", { method: "POST", body: formData });
export const uploadDocumentVersion = (id, formData) => apiFetch(`/studio/documents/${id}/versions`, { method: "POST", body: formData });
export const updateDocument = (id, body) => apiFetch(`/studio/documents/${id}`, { method: "PATCH", body });
export const archiveDocument = (id) => apiFetch(`/studio/documents/${id}/archive`, { method: "POST" });
export const downloadDocument = (id, version, name) =>
  download(`/studio/documents/${id}/download${version ? `?version=${version}` : ""}`, name || "document");

/** Downloads a file from an authenticated GET endpoint. */
async function download(path, fallbackName) {
  const res = await fetch(`${API_BASE_URL}${path}`, { headers: { Authorization: `Bearer ${getToken()}`, Accept: "*/*" } });
  if (!res.ok) throw new Error(res.status === 404 ? "This file is not available." : "Couldn't download the file.");
  const name = /filename="?([^";]+)"?/.exec(res.headers.get("content-disposition") || "")?.[1] || fallbackName;
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
