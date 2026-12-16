import type { MetadataRoute } from "next";
import { APP_CONFIG } from "@/constant/app.config";
import { PUBLISHED_POSTS, publishedByLocale, blogPath, blogIndexPath } from "@/content/blog";

const site = APP_CONFIG.contact.website;

export default function sitemap(): MetadataRoute.Sitemap {
  // Only published posts (drafts carry robots:noindex and aren't linked).
  // EN articles live under /blog, RW articles under /rw/blog — each language's
  // index is included only when it has at least one live article.
  // No lastModified on index/static pages: there is no real date for them, and
  // a fresh timestamp on every build tells Google nothing useful.
  const blogIndexes: MetadataRoute.Sitemap = (["en", "rw"] as const)
    .filter((l) => publishedByLocale(l).length > 0)
    .map((l) => ({
      url: `${site}${blogIndexPath(l)}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

  const blog: MetadataRoute.Sitemap = [
    ...blogIndexes,
    ...PUBLISHED_POSTS.map((p) => ({
      url: `${site}${blogPath(p.meta)}`,
      lastModified: new Date(p.meta.updatedAt ?? p.meta.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return [
    // Marketing homepages — English at "/" and its Kinyarwanda twin at "/rw",
    // each declaring the other via hreflang alternates. /welcome and /service
    // are deliberately absent: /welcome 301s to "/", and /service belongs to the
    // app domain.
    {
      url: site,
      changeFrequency: "daily",
      priority: 1,
      alternates: {
        languages: {
          en: site,
          rw: `${site}/rw`,
        },
      },
    },
    {
      url: `${site}/rw`,
      changeFrequency: "daily",
      priority: 1,
      alternates: {
        languages: {
          en: site,
          rw: `${site}/rw`,
        },
      },
    },
    ...["/privacy", "/terms"].map((route) => ({
      url: `${site}${route}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...blog,
  ];
}
