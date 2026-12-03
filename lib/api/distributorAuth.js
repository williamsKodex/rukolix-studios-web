import { apiFetch } from "@/lib/api/client";

/**
 * @param {object} payload
 * @param {string} payload.company_name
 * @param {string} payload.contact_name
 * @param {string} payload.email
 * @param {string} payload.password
 * @param {string} payload.password_confirmation
 * @param {"creator"|"producer"} payload.type
 * @param {string} [payload.phone]
 * @param {string} [payload.country]  ISO 3166-1 alpha-2
 */
export function register(payload) {
  return apiFetch("/register", { method: "POST", body: payload, auth: false });
}

export function login({ email, password }) {
  return apiFetch("/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
}

export function me() {
  return apiFetch("/me");
}

export function logout() {
  return apiFetch("/logout", { method: "POST" });
}

// /**
//  * @param {{current_password: string, new_password: string, new_password_confirmation: string}} payload
//  */
// export function changePassword(payload) {
//   return apiFetch("/distributor/password", { method: "POST", body: payload });
// }

/**
 * @param {{current_password: string, password: string, password_confirmation: string}} payload
 */
export function changePassword(payload) {
  return apiFetch("/distributor/password", {
    method: "POST",
    body: payload,
  });
}

/**
 * Forgot-password step 1: ask the API to email a reset link.
 * The API always responds with the same generic success message.
 * @param {{email: string}} payload
 */
export function forgotPassword({ email }) {
  return apiFetch("/distributor/forgot-password", {
    method: "POST",
    body: { email },
    auth: false,
  });
}

/**
 * Forgot-password step 2: set a new password using the emailed token.
 * @param {{token: string, email: string, password: string, password_confirmation: string}} payload
 */
export function resetPassword(payload) {
  return apiFetch("/distributor/reset-password", {
    method: "POST",
    body: payload,
    auth: false,
  });
}
