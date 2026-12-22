import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findService, publishedServices } from "@/content/services/services";
import { RW_SERVICE_COPY } from "@/content/services/services.rw";
import { ServicePageView } from "@/components/marketing/service-page-view";
import { marketingUrl } from "@/components/marketing/marketing-content";

// Kinyarwanda service pages. Generated from the same taxonomy as the English
// pages. A page is served with noindex (and kept out of the sitemap) until its
// copy is marked reviewed by a native speaker.
function rwFor(slug: string) {
  const entry = findService(slug);
  const rw = RW_SERVICE_COPY[slug];
  if (!entry || !entry.published || !rw) return undefined;
  return { entry, rw };
}

export function generateStaticParams() {
  return publishedServices()
    .filter((s) => RW_SERVICE_COPY[s.slug])
    .map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const found = rwFor(slug);
  if (!found) return {};
  const { rw } = found;
  const url = marketingUrl(`/rw/services/${slug}`);
  const enUrl = marketingUrl(`/services/${slug}`);
  return {
    title: rw.copy.title,
    description: rw.copy.metaDescription,
    alternates: {
      canonical: url,
      // Pair with the English page only once the Kinyarwanda copy is reviewed.
      ...(rw.reviewed ? { languages: { en: enUrl, rw: url } } : {}),
    },
    robots: rw.reviewed ? undefined : { index: false, follow: true },
    openGraph: { title: rw.copy.title, description: rw.copy.metaDescription, url, locale: "rw_RW" },
  };
}

export default async function ServicePageRw({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const found = rwFor(slug);
  if (!found) notFound();
  return <ServicePageView entry={found.entry} copy={found.rw.copy} lang="rw" />;
}
