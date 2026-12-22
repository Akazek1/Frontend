import type { Metadata } from "next";
import Link from "next/link";
import { publishedServices } from "@/content/services/services";
import { marketingUrl } from "@/components/marketing/marketing-content";

// Services index: links to every published English service page.
export const metadata: Metadata = {
  title: "Home services in Kigali | Huza.app",
  description:
    "Find home services in Kigali: house cleaning, domestic helpers, cooks, home tutors, plumbers and electricians. Compare profiles on Huza and agree the details directly.",
  alternates: { canonical: marketingUrl("/services") },
};

export default function ServicesIndexEn() {
  const services = publishedServices();
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Home services in Kigali</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-muted">
        Find a house cleaner, domestic helper, cook, home tutor, plumber or electrician in Kigali. Compare
        profiles on Huza and agree the details directly with the worker.
      </p>
      <ul className="mt-10 divide-y divide-black/5">
        {services.map((s) => (
          <li key={s.slug} className="py-4">
            <Link href={`/services/${s.slug}`} className="text-lg font-semibold text-brand hover:underline">
              {s.en.h1}
            </Link>
            <p className="mt-1 text-sm text-ink-muted">{s.en.metaDescription}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
