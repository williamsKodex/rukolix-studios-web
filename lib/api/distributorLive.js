import { apiFetch } from "@/lib/api/client";

// Distributor live streaming. Same endpoints the mobile app's
// screens/live hooks use, so a stream created or hosted here behaves
// identically for viewers.

const base = "/distributor/live-streams";

export const listLiveStreams = () => apiFetch(base);

export const getLiveStream = (id) => apiFetch(`${base}/${id}`);

/**
 * @param {{title: string, description?: string, scheduled_at?: string|null, record?: boolean}} payload
 */
export const createLiveStream = (payload) =>
  apiFetch(base, { method: "POST", body: payload });

// heartbeat: true opts into heartbeats + the single-host-session guard.
export const goLive = (id) =>
  apiFetch(`${base}/${id}/go-live`, { method: "POST", body: { heartbeat: true } });

export const renewHostToken = (id) =>
  apiFetch(`${base}/${id}/token`, { method: "POST" });

export const sendHeartbeat = (id, sessionId) =>
  apiFetch(`${base}/${id}/heartbeat`, { method: "POST", body: { session_id: sessionId } });

export const endLiveStream = (id) =>
  apiFetch(`${base}/${id}/end`, { method: "POST" });

export const getLiveAnalytics = (id) => apiFetch(`${base}/${id}/analytics`);

// ---- Raise hand / speakers ----
export const listSpeakerRequests = (id) => apiFetch(`${base}/${id}/speaker-requests`);

/** action: approve | deny | end | mute | unmute | make-cohost | remove-cohost */
export const speakerAction = (id, requestId, action) =>
  apiFetch(`${base}/${id}/speaker-requests/${requestId}/${action}`, { method: "POST" });

// ---- Chat moderation ----
export const deleteChatMessage = (id, messageId) =>
  apiFetch(`${base}/${id}/chat/messages/${messageId}/delete`, { method: "POST" });

export const muteChatUser = (id, userId, timeoutMinutes = 10) =>
  apiFetch(`${base}/${id}/chat/mute`, {
    method: "POST",
    body: { user_id: userId, timeout_minutes: timeoutMinutes },
  });

export const banFromStream = (id, userId, reason) =>
  apiFetch(`${base}/${id}/ban`, { method: "POST", body: { user_id: userId, reason } });

// ---- Polls ----
export const getCurrentPoll = (id) => apiFetch(`${base}/${id}/polls/current`);

export const createPoll = (id, question, options) =>
  apiFetch(`${base}/${id}/polls`, { method: "POST", body: { question, options } });

export const closePoll = (id, pollId) =>
  apiFetch(`${base}/${id}/polls/${pollId}/close`, { method: "POST" });

/** Chat user ids are "user-123" for viewers, "dist-45" for distributors. */
export function viewerIdFromChatId(chatUserId) {
  const match = /^user-(\d+)$/.exec(chatUserId || "");
  return match ? Number(match[1]) : null;
}

// ---- Movie/TV premiere ----
// A premiere is a live stream (event_type "premiere") wrapped around one of
// the distributor's own titles. Creating, starting or ending it never
// publishes the title; that is a separate choice afterwards.

/** Titles that can be premiered: { movies: [...], episodes: [...] } */
export const listPremiereContent = (search) =>
  apiFetch(`${base}/premiere-content${search ? `?search=${encodeURIComponent(search)}` : ""}`);

export const updatePremiere = (id, payload) =>
  apiFetch(`${base}/${id}/premiere`, { method: "PATCH", body: payload });

/** Paid tickets are refunded to buyers' wallets automatically. */
export const cancelPremiere = (id, reason) =>
  apiFetch(`${base}/${id}/premiere/cancel`, { method: "POST", body: { reason } });

/** action: play | pause | seek | end_screening. version = last state.version seen. */
export const premierePlayback = (id, action, { position, version } = {}) =>
  apiFetch(`${base}/${id}/premiere/playback`, {
    method: "POST",
    body: { action, position: position ?? null, version: version ?? null },
  });

export const getPremiereState = (id) => apiFetch(`${base}/${id}/premiere/state`);

export const getPremiereSource = (id) => apiFetch(`${base}/${id}/premiere/source`);

/** decision: publish_now | publish_later | keep_unpublished */
export const decidePremierePublication = (id, decision, publishAt) =>
  apiFetch(`${base}/${id}/premiere/publication`, {
    method: "POST",
    body: { decision, publish_at: publishAt || null },
  });

export const listGuests = (id) => apiFetch(`${base}/${id}/guests`);

export const inviteGuest = (id, email, roleLabel) =>
  apiFetch(`${base}/${id}/guests`, { method: "POST", body: { email, role_label: roleLabel || null } });

export const revokeGuest = (id, inviteId) =>
  apiFetch(`${base}/${id}/guests/${inviteId}/revoke`, { method: "POST" });

/**
 * Where a viewer is in the screening right now, extrapolated from the
 * server snapshot (server_time is ms). Shared by host monitor and share page.
 */
export function premierePositionNow(state, clockOffsetMs = 0) {
  if (!state) return 0;
  if (state.playback_state !== "playing") return state.position || 0;
  const elapsed = (Date.now() + clockOffsetMs - state.server_time) / 1000;
  return Math.max(0, (state.position || 0) + elapsed);
}
