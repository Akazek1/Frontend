import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { APP_CONFIG } from "@/constant/app.config";
import { isMarketingHost } from "@/lib/marketing-host";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const privatePaths = [
    "/agency/",
    "/book/",
    "/bookings/",
    "/business/",
    "/checkout/",
    "/conversations/",
    "/inquiries/",
    "/logout",
    "/more/",
    "/offline",
    "/onboarding/",
    "/organization/",
    "/placements/",
    "/post-job",
    "/profile",
    "/received-bookings/",
    "/work/",
  ];

  // robots.txt is served on both hosts from this one app. Each host must only
  // name itself: the marketing host points at the marketing sitemap; the app
  // host gets its own rules and no marketing sitemap (an app sitemap comes later,
  // if public jobs/providers are opened up for indexing).
  const host = (await headers()).get("host") ?? "";
  if (!isMarketingHost(host)) {
    return {
      rules: { userAgent: "*", disallow: privatePaths },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/rw", "/blog", "/rw/blog", "/privacy", "/terms"],
      disallow: privatePaths,
    },
    sitemap: `${APP_CONFIG.contact.website}/sitemap.xml`,
    host: APP_CONFIG.contact.website,
  };
}
