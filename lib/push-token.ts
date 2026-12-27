// The push token the backend currently holds for this phone. It lives in Cache
// Storage because the service worker needs it too, and has no localStorage.
export const PUSH_TOKEN_CACHE = "push-token";
const ENTRY = "/push-token";

export async function savePushToken(token: string) {
  const cache = await caches.open(PUSH_TOKEN_CACHE);
  await cache.put(ENTRY, new Response(token));
}

export async function readPushToken(): Promise<string | null> {
  const saved = await caches.match(ENTRY, { cacheName: PUSH_TOKEN_CACHE });
  return saved ? saved.text() : null;
}

export async function forgetPushToken() {
  await caches.delete(PUSH_TOKEN_CACHE);
}

/**
 * Runs in the service worker when the browser replaces this phone's push
 * address. Gets a token for the new address and tells the backend, so
 * notifications keep arriving without the app being opened. If the report
 * fails, the app registers the new token itself the next time it opens.
 */
export async function renewPushToken(getNewToken: () => Promise<string>, apiBase: string) {
  const oldToken = await readPushToken();
  // Signed out, or notifications turned off here: don't subscribe again.
  if (!oldToken) return;

  const newToken = await getNewToken();
  if (!newToken || newToken === oldToken) return;

  const res = await fetch(`${apiBase}/notifications/push-token/renew`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ oldToken, newToken }),
  });
  if (res.ok) await savePushToken(newToken);
}
