import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearSensitiveSwCaches } from "@/lib/pwa-caches";
import { forgetPushToken, readPushToken, renewPushToken, savePushToken } from "@/lib/push-token";

const API = "https://api.example.test";
const fetchMock = vi.fn();

/** Cache Storage, which jsdom doesn't have. */
function fakeCaches() {
  const stores = new Map<string, Map<string, string>>();
  return {
    open: async (name: string) => {
      if (!stores.has(name)) stores.set(name, new Map());
      return { put: async (key: string, res: Response) => void stores.get(name)!.set(key, await res.text()) };
    },
    match: async (key: string, { cacheName }: { cacheName: string }) => {
      const body = stores.get(cacheName)?.get(key);
      return body === undefined ? undefined : new Response(body);
    },
    delete: async (name: string) => stores.delete(name),
  };
}

beforeEach(() => {
  vi.stubGlobal("caches", fakeCaches());
  vi.stubGlobal("fetch", fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 204 })));
});
afterEach(() => vi.unstubAllGlobals());

describe("renewing the push token while the app is closed", () => {
  it("tells the backend which token replaced which, and remembers the new one", async () => {
    await savePushToken("old");
    await renewPushToken(async () => "new", API);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API}/notifications/push-token/renew`);
    expect(JSON.parse(init.body)).toEqual({ oldToken: "old", newToken: "new" });
    expect(await readPushToken()).toBe("new");
  });

  it("says nothing when the token did not change", async () => {
    await savePushToken("same");
    await renewPushToken(async () => "same", API);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps the old token when the backend did not accept the report", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
    await savePushToken("old");
    await renewPushToken(async () => "new", API);
    expect(await readPushToken()).toBe("old");
  });

  it.each([
    ["turning notifications off", forgetPushToken],
    ["signing out", clearSensitiveSwCaches],
  ])("does not subscribe the phone again after %s", async (_, leave) => {
    await savePushToken("old");
    await leave();

    const getNewToken = vi.fn();
    await renewPushToken(getNewToken, API);
    expect(getNewToken).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
