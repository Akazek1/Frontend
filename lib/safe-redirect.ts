const BASE = "https://same-origin.invalid";

/**
 * Returns a same-site path from an untrusted `redirect` query value, or null.
 * Parsed the way a browser would, so "//evil.com" and "/\evil.com" (which
 * browsers treat as another host) are rejected.
 */
export function safeRedirectPath(raw: string | null | undefined): string | null {
  if (!raw?.startsWith("/")) return null;
  try {
    const url = new URL(raw, BASE);
    // The resolved path itself can start with "//" (e.g. "/.//evil.com"),
    // which would become another host when navigated to.
    if (url.origin !== BASE || url.pathname.startsWith("//")) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}
