// Localised chrome for the blog (headings, breadcrumb, empty state, date
// formatting). Article *bodies* live in content/blog/*; this is only the
// furniture around them.
//
// ⚠️  The `rw` strings are an AI first draft and must be checked by a native
// Kinyarwanda speaker (see the i18n translation policy). Fix in place.

import type { BlogCategory } from "@/content/blog/types";

export interface BlogStrings {
  indexHeading: string;
  indexIntro: string;
  empty: string;
  breadcrumb: string;
  /** BCP-47 tag for Intl date formatting. */
  dateLocale: string;
  quickAnswer: string;
  faqHeading: string;
  relatedHeading: string;
  /** Read-time label; {n} is replaced with the minutes. */
  minRead: string;
  filterAll: string;
  categories: Record<BlogCategory, string>;
  latestHeading: string;
  readArticle: string;
  indexCtaTitle: string;
  indexCtaButton: string;
}

export const BLOG_STRINGS: Record<"en" | "rw", BlogStrings> = {
  en: {
    indexHeading: "Huza App Blog",
    indexIntro:
      "Practical guides to hiring trusted home and domestic help in Kigali and across Rwanda.",
    empty: "New articles are on the way.",
    breadcrumb: "Blog",
    dateLocale: "en-RW",
    quickAnswer: "Quick answer",
    faqHeading: "Frequently asked questions",
    relatedHeading: "Related reading",
    minRead: "{n} min read",
    filterAll: "All",
    categories: {
      hiring: "Hiring Guides",
      repairs: "Home Repairs",
      safety: "Safety & Trust",
      workers: "For Workers",
    },
    latestHeading: "Latest articles",
    readArticle: "Read article",
    // Wording from the Huza.app blog spec (post 1 CTA).
    indexCtaTitle: "Ready to hire or find work with confidence?",
    indexCtaButton: "Open Huza.app (Free to Join)",
  },
  rw: {
    indexHeading: "Blog ya Huza App",
    indexIntro:
      "Inama zifatika ku bijyanye no gushaka akazi ko mu rugo no kubona umukozi wizewe mu Rwanda.",
    empty: "Inyandiko nshya ziraza vuba.",
    breadcrumb: "Blog",
    dateLocale: "rw-RW",
    quickAnswer: "Igisubizo cyihuse",
    faqHeading: "Ibibazo bikunze kubazwa",
    relatedHeading: "Soma n’ibi",
    minRead: "Iminota {n} yo gusoma",
    filterAll: "Byose",
    categories: {
      hiring: "Gutanga akazi",
      repairs: "Gusana mu rugo",
      safety: "Umutekano n’icyizere",
      workers: "Ku bakozi",
    },
    latestHeading: "Inyandiko ziheruka",
    readArticle: "Soma inyandiko",
    // Wording from the Huza.app blog spec (post 1 RW CTA).
    indexCtaTitle: "Witeguye guha akazi cyangwa gushaka akazi wizeye?",
    indexCtaButton: "Iyandikishe kuri Huza.app",
  },
};

export function blogDateFormatter(locale: "en" | "rw") {
  const fmt = new Intl.DateTimeFormat(BLOG_STRINGS[locale].dateLocale, {
    dateStyle: "long",
    timeZone: "UTC",
  });
  if (locale === "en") return fmt;
  // rw: Intl yields "2026 Ukuboza 22"; the copy wants "22 Ukuboza 2026".
  return {
    format(date: Date) {
      const p = Object.fromEntries(fmt.formatToParts(date).map((x) => [x.type, x.value]));
      return `${p.day} ${p.month} ${p.year}`;
    },
  };
}
