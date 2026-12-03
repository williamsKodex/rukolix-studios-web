const DRIVE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY;
const DRIVE_HOSTS = ["drive.google.com", "docs.google.com"];

/**
 * Takes whatever the user pasted and returns the URL the backend should
 * fetch. Normal Google Drive links (/file/d/ID/view, open?id=ID,
 * uc?id=ID) are converted to the Drive API "alt=media" URL. Any other
 * URL (Dropbox, CDN, an existing googleapis link) passes through as-is.
 */
export function resolveSourceUrl(input) {
  const trimmed = input.trim();

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { error: "That doesn't look like a valid URL." };
  }

  if (!DRIVE_HOSTS.includes(parsed.hostname)) {
    return {
      url: trimmed,
      filename: trimmed.split("/").pop()?.split("?")[0] || trimmed,
    };
  }

  if (parsed.pathname.startsWith("/drive/folders")) {
    return {
      error:
        "That's a folder link. Please paste a link to the video file itself.",
    };
  }

  // /file/d/<ID>/view, /document/d/<ID>/..., or ?id=<ID>
  const fileId =
    parsed.pathname.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1] ||
    parsed.searchParams.get("id");

  if (!fileId) {
    return { error: "Couldn't find a file ID in that Google Drive link." };
  }

  if (!DRIVE_API_KEY) {
    return { error: "Google Drive isn't configured (missing API key)." };
  }

  return {
    url: `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${encodeURIComponent(DRIVE_API_KEY)}`,
    // Display name only, so the key never shows up in the UI or tray.
    filename: `Google Drive file (${fileId.slice(0, 8)}…)`,
  };
}
