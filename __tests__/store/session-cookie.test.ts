import { configureStore } from "@reduxjs/toolkit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { fetchUser, signOut } = vi.hoisted(() => ({ fetchUser: vi.fn(), signOut: vi.fn() }));
vi.mock("@/services/auth-service", () => ({ default: { getCurrentUser: fetchUser, logout: signOut } }));

import authReducer, { getCurrentUser, logout } from "@/store/slices/auth-slice";
import { hasTokenCookie } from "@/lib/auth-utils";

const user = { id: "u1", firstName: "Test", roles: [] };
const revalidate = () =>
  configureStore({ reducer: { auth: authReducer } }).dispatch(getCurrentUser());

afterEach(() => vi.unstubAllGlobals());

describe("restoring the route cookie", () => {
  beforeEach(() => {
    // The global setup stubs localStorage with no-op mocks; these tests need it
    // to actually hold the token.
    const data = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    });
    document.cookie = "token=; path=/; max-age=0";
    fetchUser.mockReset();
  });

  it("restores a missing cookie once the server accepts the session", async () => {
    localStorage.setItem("token", "live");
    fetchUser.mockResolvedValue(user);
    await revalidate();
    expect(document.cookie).toContain("token=live");
  });

  it("does not restore it when the server rejects the session", async () => {
    localStorage.setItem("token", "revoked");
    fetchUser.mockRejectedValue(new Error("401"));
    await revalidate();
    expect(hasTokenCookie()).toBe(false);
  });

  it("ignores a profile reply that lands while signing out", async () => {
    localStorage.setItem("token", "live");
    const store = configureStore({ reducer: { auth: authReducer } });
    let finishSignOut = () => {};
    signOut.mockReturnValue(new Promise<void>((r) => (finishSignOut = r)));
    fetchUser.mockResolvedValue(user);

    const checking = store.dispatch(getCurrentUser());
    const leaving = store.dispatch(logout());
    await checking;
    finishSignOut();
    await leaving;

    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(hasTokenCookie()).toBe(false);
  });

  it("does not bring back a session that was logged out during the check", async () => {
    localStorage.setItem("token", "live");
    fetchUser.mockImplementation(async () => {
      localStorage.removeItem("token");
      return user;
    });
    await revalidate();
    expect(hasTokenCookie()).toBe(false);
  });
});
