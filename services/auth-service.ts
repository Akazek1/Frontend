import api from "@/lib/axios";
import toast from "react-hot-toast";
import { getAuthToken } from "@/lib/auth-utils";
import { unregisterFcmToken } from "@/services/fcm-token-service";
import { clearPersistedQueryCache } from "@/lib/query-persistence";
import { clearAppQueryClient } from "@/lib/query-client";
import { clearSensitiveSwCaches } from "@/lib/pwa-caches";

// Define types for auth requests and responses
export interface SendOtpRequest {
  phoneNumber: string;
  // 'login' = number must already exist; 'signup' = number must be new.
  purpose?: "login" | "signup";
  // Current UI locale (e.g. "rw"), so the OTP SMS is sent in the language the
  // user is viewing the app in — needed at signup, before an account (and its
  // saved preferredLanguage) exists. The backend falls back to English if absent.
  locale?: string;
  // Name typed on the signup form, stored on the OTP row so an admin can follow
  // up with a drop-off who never verified. Sent only for purpose "signup".
  firstName?: string;
  lastName?: string;
}

export interface VerifyOtpRequest {
  phoneNumber: string;
  otp: string;
}

// All account roles, matching the backend `UserRole` enum.
// (WORKER is shown as "provider" in the UI — see ViewMode, a separate concept.)
export type UserRole =
  | "WORKER"
  | "EMPLOYER"
  | "COMPANY"
  | "STAFFING_AGENCY"
  | "ADMIN"
  | "SUB_ADMIN";

// The two roles a person can self-select during consumer onboarding.
// Distinct from ViewMode ("provider" | "employer"), which is a UI lens, not an account role.
export type OnboardingRole = Extract<UserRole, "WORKER" | "EMPLOYER">;

export interface AuthResponse {
  data: {
    token: string;
    isNewUser?: boolean;
    user: {
      id: string;
      phoneNumber: string;
      firstName: string;
      lastName: string;
      email: string;
      roles: UserRole[];
      // Provider capability (replaces the WORKER role; populated by the backend).
      isProvider?: boolean;
      // Opt-in: show full name publicly. Off by default.
      publicFullName?: boolean;
      publicNameConsentVersion?: number | null;
      isMobileVerified: boolean;
      isEmailVerified: boolean;
      profilePicture?: string;
      isProfileComplete?: boolean;
      employerOnboardingComplete?: boolean;
      workerOnboardingComplete?: boolean;
      hasPin?: boolean;
      // Admin-assigned PIN the user has not yet kept or replaced.
      pinIsTemporary?: boolean;
      termsAcceptedAt?: string | null;
      accountType?: "INDIVIDUAL" | "COMPANY";
      dateOfBirth?: string;
      gender?: string;
      languages?: string[];
      bio?: string;
      educationLevel?: string;
      healthStatus?: string;
      preferredWorkTime?: string;
      topQualities?: string[];
      country?: string;
      username?: string;
    };
  };
}

// Auth service functions
const authService = {
  // Send OTP to phone number
  sendOtp: async (
    data: SendOtpRequest
  ): Promise<{ message: string; phoneNumber: string; devCode?: string }> => {
    try {
      const response = await api.post<{ data: { message: string; phoneNumber: string; devCode?: string } }>(
        "/auth/request-otp",
        data
      );
      // Backend wraps response in { data, statusCode, message, timestamp }
      const result = response.data.data || response.data;
      // Dev convenience: the backend includes `devCode` only outside production
      // (the noop provider sends no real SMS). Show it so testers can grab the
      // code. This field never exists in production responses.
      if (result?.devCode) {
        toast.success(`Dev OTP: ${result.devCode}`, { duration: 10000, icon: "🔑" });
      }
      return result;
    } catch (error) {
      console.error("Error in sendOtp service:", error);
      throw error;
    }
  },

  // Verify OTP — token storage is handled entirely by the Redux slice
  // (which knows whether to use 30-min expiry for signup tokens or 1-day for real sessions)
  verifyOtp: async (data: VerifyOtpRequest): Promise<AuthResponse["data"]> => {
    try {
      const response = await api.post<AuthResponse>("/auth/verify-otp", data);
      return response.data.data;
    } catch (error) {
      console.error("Error in verifyOtp service:", error);
      throw error;
    }
  },

  // Logout user
  logout: async (): Promise<void> => {
    try {
      await unregisterFcmToken();
    } catch {
      // ignore — proceed to clear the session regardless
    }

    try {
      // Purge persisted (on-disk) cache AND the in-memory query client, so a
      // shared device doesn't leak the previous user's cached data after logout.
      await clearPersistedQueryCache();
      clearAppQueryClient();
      // Same reason for the service-worker caches: cached pages and API
      // responses would otherwise remain readable offline after logout.
      await clearSensitiveSwCaches();
    } catch {
      // ignore — proceed to clear the session regardless
    }

    // Revoke the refresh token server-side first — it lives in an HttpOnly
    // cookie the browser can't clear, so without this the 90-day session would
    // survive "logout". Best-effort: still clear local state if the call fails.
    try {
      await api.post("/auth/logout", {}, { skipAuthRedirect: true });
    } catch {
      // ignore — proceed to clear local state regardless
    }
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  },

  // Get current user
  getCurrentUser: async (): Promise<AuthResponse["data"]["user"]> => {
    interface GetUserResponse {
      data: {
        user: AuthResponse["data"]["user"]
      }
    }
    const response = await api.get<GetUserResponse>("/auth/me")
    return response.data.data?.user
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return getAuthToken() !== null;
  },
};

export default authService;
