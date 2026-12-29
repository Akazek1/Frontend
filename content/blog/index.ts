import type { BlogPost } from "./types";
export type { BlogPost, BlogPostMeta, BlogStatus } from "./types";
import * as hireNannyKigali from "./hire-nanny-kigali";
import * as expatGuide from "./expat-guide-home-services-rwanda";
import * as akaziRwanda from "./akazi-mu-rwanda-huza";
import * as domesticWorkerPayEn from "./domestic-worker-minimum-wage-rwanda-2026";
import * as domesticWorkerPayRw from "./umushahara-w-umukozi-wo-mu-rugo-rwanda-2026";
import * as technicianEn from "./trusted-plumber-electrician-kigali";
import * as technicianRw from "./umutekinisiye-wizewe-w-amazi-amashanyarazi-kigali";
import * as cleaningPricesEn from "./house-cleaning-prices-rwanda";
import * as cleaningPricesRw from "./igiciro-cyo-gusukura-inzu-mu-rwanda";
import * as firstDayEn from "./first-day-checklist-house-helper-rwanda";
import * as firstDayRw from "./umunsi-wa-mbere-n-umukozi-wo-mu-rugo";
import * as elderlyCareEn from "./elderly-care-home-caregiver-rwanda";
import * as elderlyCareRw from "./kwita-ku-bageze-mu-zabukuru-mu-rugo";
import * as workerProfileEn from "./get-hired-faster-cleaners-helpers-huza";
import * as workerProfileRw from "./iyandikishe-ku-buntu-kuri-huza-umwirondoro";

// Static registry — one entry per article module. No filesystem / MDX pipeline
// (keeps next.config.ts untouched); articles are plain .tsx exporting `meta` +
// `Body`.
const MODULES = [
  hireNannyKigali,
  expatGuide,
  akaziRwanda,
  domesticWorkerPayEn,
  domesticWorkerPayRw,
  technicianEn,
  technicianRw,
  cleaningPricesEn,
  cleaningPricesRw,
  firstDayEn,
  firstDayRw,
  elderlyCareEn,
  elderlyCareRw,
  workerProfileEn,
  workerProfileRw,
];

export const ALL_POSTS: BlogPost[] = MODULES.map((m) => ({
  meta: m.meta,
  Body: m.Body,
})).sort((a, b) => b.meta.publishedAt.localeCompare(a.meta.publishedAt));

/** Posts that are live — indexable, listed, in the sitemap. */
export const PUBLISHED_POSTS: BlogPost[] = ALL_POSTS.filter(
  (p) => p.meta.status === "published",
);

export function getPost(slug: string): BlogPost | undefined {
  return ALL_POSTS.find((p) => p.meta.slug === slug);
}

/**
 * Canonical path for an article, by language. EN articles live under /blog,
 * Kinyarwanda articles under /rw/blog — mirroring the /welcome ↔ /rw split so
 * the marketing nav/footer stay in the reader's language.
 */
export function blogPath(meta: BlogPost["meta"]): string {
  return meta.locale === "rw" ? `/rw/blog/${meta.slug}` : `/blog/${meta.slug}`;
}

/** hreflang map for a post that has a twin in the other language. */
export function blogLanguagePaths(
  meta: BlogPost["meta"],
): { en: string; rw: string; "x-default": string } | undefined {
  const twin = meta.alternateSlug ? getPost(meta.alternateSlug) : undefined;
  if (!twin || twin.meta.status !== "published" || meta.status !== "published") return undefined;
  const [en, rw] = meta.locale === "en" ? [meta, twin.meta] : [twin.meta, meta];
  return { en: blogPath(en), rw: blogPath(rw), "x-default": blogPath(en) };
}

/** Index path for a language. */
export function blogIndexPath(locale: "en" | "rw"): string {
  return locale === "rw" ? "/rw/blog" : "/blog";
}

/** Published posts in one language, newest first. */
export function publishedByLocale(locale: "en" | "rw"): BlogPost[] {
  return PUBLISHED_POSTS.filter((p) => p.meta.locale === locale);
}
