import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  getAuthToken,
  getStoredAuthUser,
  hasTokenCookie,
  writeTokenCookie,
} from "@/lib/auth-utils";
import authService, {
  type SendOtpRequest,
  type VerifyOtpRequest,
  type AuthResponse,
} from "@/services/auth-service";
import { toast } from "react-hot-toast";
import type { AxiosError } from "axios";

// Define the auth state interface
interface AuthState {
  user: AuthResponse["data"]["user"] | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  otpSent: boolean;
  phoneNumber: string | null;
  // Bumped on every local updateUser() (e.g. a profile picture upload).
  // getCurrentUser() is a slow session-validation GET fired once per page
  // load — on a cold-starting backend it can take many seconds, long enough
  // for the user to upload a new photo before it resolves. Without this
  // guard, the stale response (fetched before the upload) would silently
  // overwrite the fresh local data when it finally lands.
  userUpdateVersion: number;
  // Snapshot of userUpdateVersion taken when the in-flight getCurrentUser()
  // request started; compared against the current version in `fulfilled` to
  // detect whether a newer local update superseded it.
  pendingFetchVersion: number | null;
  // True while the onboarding flow is actively at the PIN setup step.
  // In-memory only — resets on refresh, which is intentional: a refresh
  // while in PIN setup should show the PinGate overlay everywhere.
  pinSetupInProgress: boolean;
}

// Helper function to safely parse localStorage
const getStoredUser = () => {
  if (typeof window === "undefined") return null;
  
  try {
    const user = getStoredAuthUser<
      AuthResponse["data"]["user"] & { userType?: string }
    >();
    if (!user) {
      return null;
    }

    // Migration: Convert old userType to roles array
    if (user && !user.roles && user.userType) {
      user.roles = [user.userType === "Agency" ? "EMPLOYER" : "WORKER"];
      delete user.userType;
      localStorage.setItem("user", JSON.stringify(user));
    }

    return user;
  } catch (error) {
    console.error("Error parsing stored user:", error);
    // Clear invalid data
    localStorage.removeItem("user");
    return null;
  }
};

const storedUser = getStoredUser();

// Sync profileComplete cookie with stored user state on load
if (typeof document !== "undefined" && storedUser) {
  if (storedUser.firstName) {
    document.cookie = "profileComplete=true; path=/; max-age=31536000";
  } else {
    document.cookie = "profileComplete=; path=/; max-age=0";
  }
}

// Initial state
const initialState: AuthState = {
  user: storedUser,
  token: getAuthToken(),
  isAuthenticated: !!getAuthToken(),
  isLoading: false,
  error: null,
  otpSent: false,
  phoneNumber: null,
  userUpdateVersion: 0,
  pendingFetchVersion: null,
  pinSetupInProgress: false,
};

// Async thunks
export const sendOtp = createAsyncThunk(
  "auth/sendOtp",
  async (data: SendOtpRequest, { rejectWithValue }) => {
    try {
      return await authService.sendOtp(data);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const message = err.response?.data?.message || "Failed to send OTP";
      return rejectWithValue(message);
    }
  }
);

export const verifyOtp = createAsyncThunk(
  "auth/verifyOtp",
  async (data: VerifyOtpRequest, { rejectWithValue }) => {
    try {
      const response = await authService.verifyOtp(data);
      return response;
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const message = err.response?.data?.message || "OTP verification failed";
      return rejectWithValue(message);
    }
  }
);

// True while a sign-out is running. The stored token outlives logout.pending (the
// server call needs it), so its presence alone doesn't mean "still signed in".
// Module-level, not Redux: it must not be persisted across a reload.
let signingOut = false;

export const logout = createAsyncThunk("auth/logout", async () => {
  signingOut = true;
  try {
    // Revoke the server-side refresh token (HttpOnly cookie) before clearing
    // local state, so the session can't be silently refreshed afterwards.
    await authService.logout();
    localStorage.removeItem("token");
    localStorage.removeItem("signupToken");
    localStorage.removeItem("user");
    document.cookie = "token=; path=/; max-age=0";
    document.cookie = "profileComplete=; path=/; max-age=0";
  } finally {
    signingOut = false;
  }
});

export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const user = await authService.getCurrentUser();
      // A reply that lands during or after a sign-out must not put the user back
      // on screen.
      const token = getAuthToken();
      if (signingOut || !token) return rejectWithValue("Signed out");
      // The browser can drop the route cookie while localStorage keeps the
      // session (Safari caps script-set cookies at about 7 days), and middleware
      // then treats a signed-in user as a guest. Restore it only here, after the
      // server accepted the session: a signed-out, banned or expired token fails
      // the call above and is cleared by the axios 401 handler instead.
      if (user && !hasTokenCookie()) writeTokenCookie(token);
      return user;
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const message = err.response?.data?.message || "Failed to get user";
      return rejectWithValue(message);
    }
  }
);

// Auth slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    resetAuthState: (state) => {
      state.error = null;
      state.isLoading = false;
    },
    setPinSetupInProgress: (state, action: PayloadAction<boolean>) => {
      state.pinSetupInProgress = action.payload;
    },
    setPhoneNumber: (state, action: PayloadAction<string>) => {
      state.phoneNumber = action.payload;
    },
    updateUser(state, action: PayloadAction<Partial<AuthState["user"]>>) {
      state.userUpdateVersion += 1;
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      } else {
        state.user = action.payload as AuthState["user"];
      }
      if (typeof window !== "undefined") {
        localStorage.setItem("user", JSON.stringify(state.user));
        if (state.user?.firstName) {
          document.cookie = "profileComplete=true; path=/; max-age=31536000";
        } else {
          document.cookie = "profileComplete=; path=/; max-age=0";
        }
      }
    },
    // Called after complete-signup succeeds — sets real session from a signup-token state
    setSession(state, action: PayloadAction<{ user: AuthState["user"]; token: string }>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      if (typeof window !== "undefined") {
        localStorage.setItem("user", JSON.stringify(action.payload.user));
        localStorage.setItem("token", action.payload.token);
        // The signup token has served its purpose — discard it
        localStorage.removeItem("signupToken");
        writeTokenCookie(action.payload.token);
        document.cookie = "profileComplete=true; path=/; max-age=31536000";
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Send OTP cases
      .addCase(sendOtp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendOtp.fulfilled, (state) => {
        state.isLoading = false;
        state.otpSent = true;
        toast.success("OTP sent successfully");
      })
      .addCase(sendOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Verify OTP cases
      .addCase(verifyOtp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.otpSent = false;
        state.phoneNumber = null;

        if (action.payload.isNewUser) {
          // Phone verified but no account yet — hold the signup token under a
          // SEPARATE key. It must never look like a real session: no `token`
          // cookie (so middleware won't gate routes as authenticated) and no
          // `token` localStorage entry (so getAuthToken() stays null).
          state.token = null;
          state.user = null;
          state.isAuthenticated = false;
          if (typeof window !== "undefined") {
            localStorage.setItem("signupToken", action.payload.token);
            // Make sure no stale session artifacts linger
            localStorage.removeItem("token");
            document.cookie = "token=; path=/; max-age=0";
          }
        } else {
          // Returning user — fully authenticated
          state.isAuthenticated = true;
          state.user = action.payload.user;
          state.token = action.payload.token;
          if (typeof window !== "undefined") {
            localStorage.setItem("user", JSON.stringify(action.payload.user));
            localStorage.setItem("token", action.payload.token);
            writeTokenCookie(action.payload.token);
            if (action.payload.user?.firstName) {
              document.cookie = "profileComplete=true; path=/; max-age=31536000";
            } else {
              document.cookie = "profileComplete=; path=/; max-age=0";
            }
          }
          toast.success("Welcome back!");
        }
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Logout: flip Redux state immediately on dispatch so protected UI hides
      // right away; the fulfilled case just shows the toast after server cleanup.
      //
      // Deliberately does NOT touch localStorage/the cookie here (unlike this
      // reducer's previous version). Those live in the thunk body's `logout()`,
      // AFTER it awaits authService.logout() — which needs getAuthToken() to
      // still return a real token so the revoke-refresh-token POST /auth/logout
      // call actually authenticates. Clearing it here raced ahead of that call:
      // /auth/logout fired with no Authorization header, got 401, and never
      // revoked the server-side refresh token. Meanwhile any OTHER in-flight
      // request that also 401'd during that same window triggered the axios
      // interceptor's silent-refresh-on-401 — which succeeded, since the
      // refresh token was still live — silently re-authenticating the user
      // with a brand-new access token right after they'd just "logged out".
      .addCase(logout.pending, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.otpSent = false;
        state.phoneNumber = null;
      })
      .addCase(logout.fulfilled, (_state) => {
        toast.success("Logged out successfully");
      })

      // Get current user cases
      .addCase(getCurrentUser.pending, (state) => {
        state.isLoading = true;
        state.pendingFetchVersion = state.userUpdateVersion;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        // A profile update (e.g. a photo upload) landed while this
        // session-validation request was in flight — its response reflects
        // the user as of BEFORE that update, so applying it now would revert
        // the newer local change. Session validity itself still stands.
        if (state.userUpdateVersion === state.pendingFetchVersion) {
          state.user = action.payload;
        }
        if (typeof document !== "undefined" && action.payload?.firstName) {
          document.cookie = "profileComplete=true; path=/; max-age=31536000";
        }
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.isLoading = false;
        // Do NOT clear the session here. A genuinely invalid token (401) is
        // already handled by the axios interceptor (silent refresh, else
        // logout + redirect to the guest home). A transient failure — network
        // blip, 5xx, timeout, service-worker hiccup — must NOT log the user
        // out; keep the cached session so it self-heals on the next successful
        // revalidation instead of appearing logged-out until the app restarts.
      });
  },
});

export const { resetAuthState, setPhoneNumber, updateUser, setSession, setPinSetupInProgress } = authSlice.actions;
export default authSlice.reducer;
