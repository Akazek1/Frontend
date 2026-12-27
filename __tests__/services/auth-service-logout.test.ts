import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import api from "@/lib/axios";
import { getAuthToken, getPendingSignOut } from "@/lib/auth-utils";
import { unregisterFcmToken } from "@/services/fcm-token-service";
import { clearPersistedQueryCache } from "@/lib/query-persistence";
import { clearAppQueryClient } from "@/lib/query-client";
import { clearSensitiveSwCaches } from "@/lib/pwa-caches";
import authService, { finishSignOut } from "@/services/auth-service";

// These are the security-critical side effects of logout: without them, a
// shared device keeps the previous user's session, push token + cached query
// data (both on disk and in memory).
vi.mock("@/services/fcm-token-service", () => ({ unregisterFcmToken: vi.fn() }));
vi.mock("@/lib/query-persistence", () => ({ clearPersistedQueryCache: vi.fn() }));
vi.mock("@/lib/query-client", () => ({ clearAppQueryClient: vi.fn() }));
vi.mock("@/lib/pwa-caches", () => ({ clearSensitiveSwCaches: vi.fn() }));

const post = vi.mocked(api.post);
const unregister = vi.mocked(unregisterFcmToken);
const OLD = { Authorization: "Bearer old-token" };

beforeEach(() => {
  vi.clearAllMocks();
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  });
  localStorage.setItem("token", "old-token");
  localStorage.setItem("user", '{"id":"a"}');
  document.cookie = "token=old-token; path=/";
  document.cookie = "profileComplete=true; path=/";
  post.mockResolvedValue({ data: {} });
  unregister.mockResolvedValue(undefined);
  vi.mocked(clearPersistedQueryCache).mockResolvedValue(undefined);
  vi.mocked(clearSensitiveSwCaches).mockResolvedValue(undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("authService.logout", () => {
  it("removes the login from the phone before anything else happens", () => {
    void authService.logout();

    expect(getAuthToken()).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
    expect(document.cookie).not.toMatch(/token=|profileComplete=/);
  });

  it("does not wait for the server", async () => {
    let serverAnswers = () => {};
    post.mockReturnValueOnce(new Promise((r) => (serverAnswers = () => r({ data: {} }))));

    await authService.logout();

    expect(getAuthToken()).toBeNull();
    // Kept aside so it can still be finished after a reload.
    expect(getPendingSignOut()).toBe("old-token");

    serverAnswers();
    await finishSignOut();
    expect(getPendingSignOut()).toBeNull();
  });

  it("clears cached data, stops push and ends the server session with the old token", async () => {
    await authService.logout();
    await finishSignOut();

    expect(clearPersistedQueryCache).toHaveBeenCalledTimes(1);
    expect(clearAppQueryClient).toHaveBeenCalledTimes(1);
    expect(clearSensitiveSwCaches).toHaveBeenCalledTimes(1);
    expect(unregister).toHaveBeenCalledWith(OLD);
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith("/auth/logout", {}, { headers: OLD, skipAuthRedirect: true });
    expect(getPendingSignOut()).toBeNull();
  });

  it("still ends the session when stopping push or clearing caches fails", async () => {
    unregister.mockRejectedValueOnce(new Error("no service worker"));
    vi.mocked(clearPersistedQueryCache).mockRejectedValueOnce(new Error("no storage"));

    await authService.logout();
    await finishSignOut();

    expect(getAuthToken()).toBeNull();
    expect(post).toHaveBeenCalledTimes(1);
    expect(getPendingSignOut()).toBeNull();
  });
});

describe("finishSignOut", () => {
  it("tries again after a failure, until the server has ended the session", async () => {
    post.mockRejectedValueOnce(new Error("offline"));
    await authService.logout();
    await finishSignOut();
    expect(getPendingSignOut()).toBe("old-token");

    post.mockRejectedValueOnce({ response: { status: 503 } });
    await finishSignOut();
    expect(getPendingSignOut()).toBe("old-token");

    await finishSignOut();
    expect(getPendingSignOut()).toBeNull();
    expect(getAuthToken()).toBeNull();
  });

  it("stops trying once the server says the session is already over", async () => {
    post.mockRejectedValueOnce({ response: { status: 401 } });
    await authService.logout();
    await finishSignOut();
    expect(getPendingSignOut()).toBeNull();
  });

  it("does not let a stuck push service hold up ending the session", async () => {
    vi.useFakeTimers();
    unregister.mockReturnValue(new Promise(() => {}));
    await authService.logout();
    const done = finishSignOut();
    await vi.advanceTimersByTimeAsync(8000);
    await done;
    expect(post).toHaveBeenCalledTimes(1);
    expect(getPendingSignOut()).toBeNull();
  });

  it("makes a new sign-in wait, so the late sign-out can't end it", async () => {
    let serverAnswers = () => {};
    post.mockReturnValueOnce(new Promise((r) => (serverAnswers = () => r({ data: {} }))));
    post.mockResolvedValueOnce({ data: { data: { token: "new-token" } } });

    await authService.logout();
    const signingIn = authService.verifyOtp({ phoneNumber: "1", otp: "2" });
    await new Promise((r) => setTimeout(r, 0));
    expect(post.mock.calls.map((c) => c[0])).toEqual(["/auth/logout"]);

    serverAnswers();
    await signingIn;
    expect(post.mock.calls.map((c) => c[0])).toEqual(["/auth/logout", "/auth/verify-otp"]);
  });

  it("leaves someone who has signed in since alone", async () => {
    post.mockRejectedValueOnce(new Error("offline"));
    await authService.logout();
    await finishSignOut();
    localStorage.setItem("token", "new-token");
    post.mockClear();

    await finishSignOut();

    expect(post).not.toHaveBeenCalled();
    expect(getAuthToken()).toBe("new-token");
    expect(getPendingSignOut()).toBeNull();
  });

  it("does nothing for someone who never signed out", async () => {
    await finishSignOut();
    expect(post).not.toHaveBeenCalled();
    expect(getAuthToken()).toBe("old-token");
  });
});
