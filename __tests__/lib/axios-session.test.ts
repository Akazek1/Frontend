import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.unmock("@/lib/axios");
vi.mock("@/lib/pwa-caches", () => ({ clearSensitiveSwCaches: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/services/fcm-token-service", () => ({ unregisterFcmToken: vi.fn().mockResolvedValue(undefined) }));

import api from "@/lib/axios";
import { endLocalSession } from "@/lib/auth-utils";

const sent: (string | undefined)[] = [];
let accepted: string | null = null;
const refresh = vi.spyOn(axios, "post");

// Stands in for the backend: only `accepted` is a live token.
api.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
  const auth = config.headers.Authorization as string | undefined;
  sent.push(auth);
  const status = accepted && auth === `Bearer ${accepted}` ? 200 : 401;
  const response = { status, data: "ok", headers: {}, config, statusText: "" };
  if (status === 401) throw new AxiosError("401", "ERR", config, null, response);
  return response;
};
const renewsTo = (token: string, meanwhile = () => {}) =>
  refresh.mockImplementation(async () => {
    meanwhile();
    return { data: { data: { token } } };
  });
const signIn = (id: string, token: string) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify({ id }));
};

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  });
  window.history.replaceState({}, "", "/onboarding");
  document.cookie = "token=; path=/; max-age=0";
  sent.length = 0;
  accepted = null;
  refresh.mockReset();
});
afterEach(() => vi.unstubAllGlobals());

describe("renewing the login after a 401", () => {
  it("still renews an expired login quietly", async () => {
    signIn("a", "expired");
    accepted = "fresh";
    renewsTo("fresh");
    await expect(api.get("/bookings")).resolves.toMatchObject({ status: 200 });
    expect(localStorage.getItem("token")).toBe("fresh");
  });

  it("never signs back in someone whose sign-out hasn't reached the server", async () => {
    signIn("a", "old");
    endLocalSession();
    renewsTo("back-again");
    await expect(api.get("/bookings")).rejects.toThrow();
    expect(refresh).not.toHaveBeenCalled();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("drops a renewal that lands after signing out", async () => {
    signIn("a", "expired");
    renewsTo("back-again", endLocalSession);
    await expect(api.get("/bookings")).rejects.toThrow();
    expect(localStorage.getItem("token")).toBeNull();
    expect(document.cookie).not.toContain("back-again");
  });

  it("leaves someone who signed in meanwhile signed in, and doesn't act as them", async () => {
    signIn("a", "expired");
    accepted = "b-token";
    renewsTo("a-token", () => signIn("b", "b-token"));
    await expect(api.post("/messages", {})).rejects.toThrow();
    expect(localStorage.getItem("token")).toBe("b-token");
    expect(sent).toEqual(["Bearer expired"]);
  });

  it("uses the newer login when another tab renewed the same account", async () => {
    signIn("a", "expired");
    accepted = "from-other-tab";
    renewsTo("mine", () => signIn("a", "from-other-tab"));
    await expect(api.get("/bookings")).resolves.toMatchObject({ status: 200 });
    expect(localStorage.getItem("token")).toBe("from-other-tab");
  });

  it("clears the login when it can't be renewed", async () => {
    signIn("a", "expired");
    refresh.mockRejectedValue(new Error("401"));
    await expect(api.get("/bookings")).rejects.toThrow();
    expect(localStorage.getItem("token")).toBeNull();
  });
});

it("sends the sign-out with the old login even if a new one is stored", async () => {
  signIn("b", "b-token");
  accepted = "a-token";
  await api.post("/auth/logout", {}, { headers: { Authorization: "Bearer a-token" } });
  expect(sent).toEqual(["Bearer a-token"]);
});
