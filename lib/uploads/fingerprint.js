/**
 * A cheap, stable fingerprint of a local file (Studios Phase 4): SHA-256 of
 * its size and type plus the first and last megabyte. Reading the whole of a
 * multi-gigabyte film just to hash it would take minutes, and this is only
 * used to recognise the same file again (to resume an upload after a reload,
 * or to warn that it was already uploaded); it is never treated as proof.
 *
 * Resolves to null when the browser can't hash (no WebCrypto outside a
 * secure context); uploads then work as before, without resume.
 */
const SLICE = 1024 * 1024;

export async function fileFingerprint(file) {
  try {
    if (!globalThis.crypto?.subtle || !file?.slice) return null;
    const head = await file.slice(0, SLICE).arrayBuffer();
    const tail = file.size > SLICE ? await file.slice(Math.max(SLICE, file.size - SLICE)).arrayBuffer() : new ArrayBuffer(0);
    const meta = new TextEncoder().encode(`${file.size}:${file.type || ""}:`);

    const all = new Uint8Array(meta.byteLength + head.byteLength + tail.byteLength);
    all.set(meta, 0);
    all.set(new Uint8Array(head), meta.byteLength);
    all.set(new Uint8Array(tail), meta.byteLength + head.byteLength);

    const digest = await crypto.subtle.digest("SHA-256", all);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return null;
  }
}
