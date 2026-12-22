import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isGuestBrowsingEnabled } from "@/lib/feature-flags";
import { isMarketingHost } from "@/lib/marketing-host";
import { APP_CONFIG } from "@/constant/app.config";

export function middleware(request: NextRequest) {
  // Host-based split: the apex domain huza.app is the public marketing site;
  // the app lives on app.huza.app. huza.app is the ONE canonical marketing host.
  //
  // www→apex canonicalisation is done at the CDN (Vercel: huza.app is the
  // project's primary domain, www.huza.app redirects to it). It must NOT also
  // be done here: when Vercel's primary domain was still www, an in-middleware
  // "www → apex" 301 fought Vercel's "apex → www" 308 and produced an infinite
  // redirect loop (ERR_TOO_MANY_REDIRECTS) in production.
  const CANONICAL_MARKETING_ORIGIN = "https://huza.app";
  const host = request.headers.get("host") || "";
  const hostname = host.split(":")[0].toLowerCase();
  const path = request.nextUrl.pathname;

  // One address per page: /welcome is the English homepage's internal route, and
  // "/" is its only public URL. Redirect direct hits to "/" (the rewrite below
  // then serves the same page, so there is no loop).
  if (isMarketingHost(host) && path === "/welcome") {
    return NextResponse.redirect(new URL("/" + request.nextUrl.search, request.url), 301);
  }

  // Providers and the browse page belong to the app domain, not the marketing
  // site. Redirect marketing-host /service to its app URL so the marketing
  // domain stops publishing a second copy of the app browse page.
  if (isMarketingHost(host) && (path === "/service" || path.startsWith("/service/"))) {
    return NextResponse.redirect(
      new URL(path + request.nextUrl.search, APP_CONFIG.appUrl),
      301,
    );
  }

  // On the marketing host, serve the marketing homepage at "/" (rewrite keeps
  // the clean URL — no /welcome shown).
  if (isMarketingHost(host) && path === "/") {
    return NextResponse.rewrite(new URL("/welcome", request.url));
  }

  // The marketing pages are routes in this same Next app, so without a guard
  // they also render on app.huza.app (app.huza.app/welcome, /rw). That splits
  // the marketing content across two domains and confuses canonical/hreflang.
  // Send any marketing path on the app host back to the canonical marketing origin.
  const isMarketingPath =
    path === "/welcome" ||
    path === "/rw" ||
    path.startsWith("/rw/") ||
    path === "/blog" ||
    path.startsWith("/blog/") ||
    path === "/services" ||
    path.startsWith("/services/");
  if (isMarketingPath && !isMarketingHost(host) && hostname.endsWith("huza.app")) {
    return NextResponse.redirect(
      new URL(path + request.nextUrl.search, CANONICAL_MARKETING_ORIGIN),
      301,
    );
  }

  if (request.nextUrl.pathname === "/bookings" || request.nextUrl.pathname === "/jobs") {
    const workUrl = new URL("/work", request.url);
    workUrl.search = request.nextUrl.search;
    return NextResponse.redirect(workUrl, 301);
  }

  // Check for token in cookies or Authorization header
  const token =
    request.cookies.get("token")?.value ||
    request.headers.get("Authorization")?.replace("Bearer ", "");

  const isAuthenticated = !!token;
  const isProfileComplete = request.cookies.get("profileComplete")?.value === "true";

  // Phase 1 redesign: when guest browsing is enabled, the home and the jobs
  // feed/detail become publicly browseable; everything else stays gated.
  // When the flag is off, behavior is identical to before.
  const guestBrowsing = isGuestBrowsingEnabled();

  // Protected routes that require authentication
  const protectedRoutesBase = ["/profile", "/more", "/book", "/checkout", "/bookings", "/jobs", "/work", "/conversations", "/organization", "/post-job", "/received-bookings"];

  // Public routes that don't require authentication
  const publicRoutesBase = ["/provider"];

  const protectedRoutes = protectedRoutesBase;
  const publicRoutes = publicRoutesBase;

  // Under guest browsing, /jobs/[id] (job detail) is public for browsing,
  // but /jobs exact (worker dashboard) stays protected.
  const isJobDetailPublic =
    guestBrowsing && request.nextUrl.pathname.startsWith("/jobs/");

  const isPublicRoute =
    isJobDetailPublic ||
    publicRoutes.some(
      (route) =>
        request.nextUrl.pathname === route ||
        request.nextUrl.pathname.startsWith(route + "/")
    );

  const protectedRoots = protectedRoutes;

  const isProtectedRoute = protectedRoots.some(
    (route) =>
      request.nextUrl.pathname === route ||
      request.nextUrl.pathname.startsWith(route + "/")
  ) && !isPublicRoute; // Exclude public routes from protection

  // If trying to access a protected route without being logged in:
  // - Guest browsing ON  → send to home (guest can browse freely; auth gate handles action prompts)
  // - Guest browsing OFF → send to onboarding with redirect param (original behaviour)
  if (isProtectedRoute && !isAuthenticated) {
    if (guestBrowsing) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    const onboardingUrl = new URL("/onboarding", request.url);
    onboardingUrl.searchParams.set("redirect", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(onboardingUrl);
  }

  // If authenticated but profile incomplete, redirect to onboarding to finish signup
  if (isProtectedRoute && isAuthenticated && !isProfileComplete) {
    const onboardingUrl = new URL("/onboarding", request.url);
    onboardingUrl.searchParams.set("step", "complete-profile");
    return NextResponse.redirect(onboardingUrl);
  }

  // If trying to access onboarding while logged in with complete profile, redirect to home
  if (request.nextUrl.pathname === "/onboarding" && isAuthenticated && isProfileComplete) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    "/",
    "/welcome",
    "/service",
    "/service/:path*",
    "/services",
    "/services/:path*",
    "/rw",
    "/rw/:path*",
    "/blog",
    "/blog/:path*",
    "/profile/:path*",
    "/more/:path*",
    "/book/:path*",
    "/checkout/:path*",
    "/provider/:path*",
    "/bookings/:path*",
    "/jobs/:path*",
    "/work/:path*",
    "/conversations/:path*",
    "/organization/:path*",
    "/post-job/:path*",
    "/post-job",
    "/received-bookings/:path*",
    "/onboarding",
  ],
};
