import { apiFetch } from "@/lib/api/client";

/** @param {"distributor"|"system"|"announcement"|undefined} group */
export function listNotifications(group) {
  const params = group ? `?group=${group}` : "";
  return apiFetch(`/distributor/notifications${params}`);
}

/** Unread counts broken down by group, plus a total. */
export function getUnreadCount() {
  return apiFetch("/distributor/notifications/unread-count");
}

export function markNotificationRead(id) {
  return apiFetch(`/distributor/notifications/${id}/read`, { method: "POST" });
}

/** @param {"distributor"|"system"|"announcement"|undefined} group */
export function markAllNotificationsRead(group) {
  return apiFetch("/distributor/notifications/read-all", {
    method: "POST",
    body: group ? { group } : {},
  });
}
