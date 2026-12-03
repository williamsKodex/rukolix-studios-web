// Plain (non-httpOnly) cookie -- it has to be readable both from client
// components (for attaching the Authorization header) and from
// middleware.js (for guarding /studio/* routes at the edge before any
// page renders). A Sanctum personal-access token, so anyone with it can
// already call the API directly; storing it httpOnly wouldn't add real
// protection here, just remove the ability to guard routes cheaply.

const TOKEN_COOKIE = "rukolix_distributor_token";
const MAX_AGE_DAYS = 30;

export function getToken() {
  if (typeof document === "undefined") return null;

  const match = document.cookie.match(
    new RegExp(`(?:^|; )${TOKEN_COOKIE}=([^;]*)`)
  );
  return match ? decodeURIComponent(match[1]) : null;
}

export function setToken(token) {
  if (typeof document === "undefined") return;

  const maxAge = MAX_AGE_DAYS * 24 * 60 * 60;
  document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(
    token
  )}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function clearToken() {
  if (typeof document === "undefined") return;

  document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

export const TOKEN_COOKIE_NAME = TOKEN_COOKIE;
