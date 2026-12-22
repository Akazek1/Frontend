import { RW_SERVICE_COPY } from "@/content/services/services.rw";

// Blog posts that exist in both languages, keyed by the English slug. Add a
// pair here when a Kinyarwanda translation is published.
const BLOG_PAIRS: Record<string, string> = {
  "domestic-worker-minimum-wage-rwanda-2026": "umushahara-w-umukozi-wo-mu-rugo-rwanda-2026",
  "trusted-plumber-electrician-kigali": "umutekinisiye-wizewe-w-amazi-amashanyarazi-kigali",
};
const BLOG_PAIRS_RW: Record<string, string> = Object.fromEntries(
  Object.entries(BLOG_PAIRS).map(([en, rw]) => [rw, en]),
);

/**
 * Where the EN / RW toggle should go: the same page in the other language.
 * Falls back to that language's section index (or home) when no counterpart
 * exists, so the toggle never lands on an unrelated page.
 */
export function otherLanguageHref(pathname: string, onMarketingHost: boolean): string {
  const isRw = pathname === "/rw" || pathname.startsWith("/rw/");
  const enHome = onMarketingHost ? "/" : "/welcome";
  const path = isRw ? pathname.slice(3) : pathname; // "", "/blog", "/blog/x", "/services/x"

  if (path === "" || path === "/" || path === "/welcome") {
    return isRw ? enHome : "/rw";
  }

  const post = /^\/blog\/([^/]+)$/.exec(path);
  if (post) {
    const slug = post[1];
    if (isRw) return BLOG_PAIRS_RW[slug] ? `/blog/${BLOG_PAIRS_RW[slug]}` : "/blog";
    return BLOG_PAIRS[slug] ? `/rw/blog/${BLOG_PAIRS[slug]}` : "/rw/blog";
  }

  const service = /^\/services\/([^/]+)$/.exec(path);
  if (service) {
    const slug = service[1];
    if (isRw) return `/services/${slug}`;
    return RW_SERVICE_COPY[slug] ? `/rw/services/${slug}` : "/rw/services";
  }

  // Index pages (/blog, /services) exist in both languages.
  if (path === "/blog" || path === "/services") {
    return isRw ? path : `/rw${path}`;
  }

  return isRw ? enHome : "/rw";
}
