import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findService, publishedServices } from "@/content/services/services";
import { RW_SERVICE_COPY } from "@/content/services/services.rw";
import { ServicePageView } from "@/components/marketing/service-page-view";
import { marketingUrl } from "@/components/marketing/marketing-content";

// English service landing pages, generated from content/services/services.ts.
// Only published entries get a page; any other slug 404s.
export function generateStaticParams() {
  return publishedServices().map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = findService(slug);
  if (!entry || !entry.published) return {};
  return {
    title: entry.en.title,
    description: entry.en.metaDescription,
    alternates: {
      canonical: marketingUrl(`/services/${entry.slug}`),
      // Pair with the Kinyarwanda page only once its copy is reviewed.
      ...(RW_SERVICE_COPY[entry.slug]?.reviewed
        ? {
            languages: {
              en: marketingUrl(`/services/${entry.slug}`),
              rw: marketingUrl(`/rw/services/${entry.slug}`),
            },
          }
        : {}),
    },
    openGraph: {
      title: entry.en.title,
      description: entry.en.metaDescription,
      url: marketingUrl(`/services/${entry.slug}`),
    },
  };
}

export default async function ServicePageEn({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = findService(slug);
  if (!entry || !entry.published) notFound();
  return <ServicePageView entry={entry} copy={entry.en} lang="en" />;
}
