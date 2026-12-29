import type { ComponentType } from "react";

export type BlogStatus = "draft" | "published";

/** Listing category: drives the filter chips on the blog index. */
export type BlogCategory = "hiring" | "repairs" | "safety" | "workers";

export interface BlogPostMeta {
  /** URL slug — the article lives at huza.app/blog/<slug>. */
  slug: string;
  /** <html lang> + hreflang for this post. */
  locale: "en" | "rw";
  category: BlogCategory;
  title: string;
  /** Meta description + OG description. ~150–160 chars. */
  description: string;
  /**
   * Slug of the same article in the other language. Set it on both posts of a
   * pair: it emits the reciprocal hreflang tags (x-default points to EN).
   */
  alternateSlug?: string;
  /** Internal links listed under the article. */
  related?: { href: string; label: string }[];
  /** Target search terms — informational, not rendered. */
  keywords: string[];
  /** ISO date. */
  publishedAt: string;
  /** ISO date; defaults to publishedAt. */
  updatedAt?: string;
  /**
   * "draft" posts are viewable by direct URL (for review) but are excluded
   * from the blog index + sitemap and carry robots:noindex. Flip to
   * "published" once the copy is signed off (EN: human edit; RW: native
   * Kinyarwanda review — see the i18n translation policy).
   */
  status: BlogStatus;
  /** One-line note for whoever reviews this draft. */
  reviewNote?: string;
  /**
   * Hero image, as a path under /public (e.g. "/blog/my-post.jpg"). Shown at
   * the top of the article and used as the OG / Twitter share image, so it
   * should be ~1600×840 (1.9:1) and already web-optimised. Optional.
   */
  heroImage?: string;
  /** Alt text for heroImage. Required whenever heroImage is set. */
  heroImageAlt?: string;
  /**
   * Short answer shown in a callout above the article body. Optional; 1–3
   * sentences that answer the post's main question.
   */
  quickAnswer?: string;
  /** Approximate reading time in minutes, shown under the title. Optional. */
  readMinutes?: number;
  /**
   * FAQ entries rendered as an accordion at the end of the article and emitted
   * as FAQPage JSON-LD. Keep the answers identical to what the article says.
   */
  faqs?: { question: string; answer: string }[];
  /**
   * Closing call-to-action banner. Use the wording agreed for the post. The
   * button links to the web app. Omit to show no banner.
   */
  cta?: { title?: string; body?: string; button: string };
}

export interface BlogPost {
  meta: BlogPostMeta;
  /** The article body. */
  Body: ComponentType;
}
