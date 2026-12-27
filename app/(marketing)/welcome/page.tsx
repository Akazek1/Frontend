import type { Metadata } from "next";
import { MarketingHome } from "@/components/marketing/marketing-home";
import { marketingEn, marketingUrl } from "@/components/marketing/marketing-content";
import { marketingJsonLd } from "@/lib/marketing-jsonld";
import { fetchSupportPhone } from "@/lib/support-phone";

// English marketing homepage. Served at huza.app/ (middleware rewrites "/" here)
// and directly at /welcome. The Kinyarwanda twin lives at /rw; the two are
// linked with hreflang so Google can surface whichever matches the searcher's
// language — a Kinyarwanda query can land on /rw even though the app's own i18n
// is cookie-based and invisible to crawlers.
export const metadata: Metadata = {
  title: marketingEn.meta.title,
  description: marketingEn.meta.description,
  alternates: {
    canonical: marketingUrl("/"),
    languages: {
      en: marketingUrl("/"),
      rw: marketingUrl("/rw"),
      "x-default": marketingUrl("/"),
    },
  },
  openGraph: {
    title: marketingEn.meta.title,
    description: marketingEn.meta.description,
    url: marketingUrl("/"),
    locale: "en_RW",
    alternateLocale: ["rw_RW"],
  },
};

export default async function MarketingHomeEn() {
  const jsonLd = marketingJsonLd("en", marketingUrl("/"), marketingEn.meta.description, await fetchSupportPhone());
  return <MarketingHome dict={marketingEn} jsonLd={jsonLd} />;
}
