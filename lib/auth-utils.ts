function parseStoredValue(value: unknown): unknown {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function getPersistedAuthValue(key: "token" | "user"): unknown {
  if (typeof window === "undefined") return null;

  try {
    const persistedRoot = localStorage.getItem("persist:root");
    if (!persistedRoot) return null;

    const root = JSON.parse(persistedRoot);
    const nestedAuth = parseStoredValue(root.auth);
    if (nestedAuth && typeof nestedAuth === "object" && key in nestedAuth) {
      return parseStoredValue((nestedAuth as Record<string, unknown>)[key]);
    }

    return parseStoredValue(root[key]);
  } catch {
    return null;
  }
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;

  const token = localStorage.getItem("token");
  if (token) return token;

  const persistedToken = getPersistedAuthValue("token");
  return typeof persistedToken === "string" && persistedToken ? persistedToken : null;
}

// The `token` cookie only lets middleware decide which pages to serve; the API
// authenticates with the token from getAuthToken().
export function writeTokenCookie(token: string): void {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `token=${token}; path=/; max-age=${365 * 24 * 60 * 60}; SameSite=Lax${secure}`;
}

export function hasTokenCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.split("; ").some((c) => c.startsWith("token=") && c.length > "token=".length);
}

// The short-lived token issued after OTP verification for a brand-new user,
// before their account exists. Stored separately from the session `token` so it
// can never be mistaken for an authenticated session (by middleware, the axios
// interceptor, or getAuthToken). Only valid for /auth/complete-signup.
export function getSignupToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("signupToken");
}

export function getStoredAuthUser<T = unknown>(): T | null {
  if (typeof window === "undefined") return null;

  const storedUser = localStorage.getItem("user");
  if (storedUser && storedUser !== "undefined" && storedUser !== "null") {
    try {
      return JSON.parse(storedUser) as T;
    } catch {
      localStorage.removeItem("user");
    }
  }

  const persistedUser = getPersistedAuthValue("user");
  return persistedUser && typeof persistedUser === "object" ? (persistedUser as T) : null;
}
