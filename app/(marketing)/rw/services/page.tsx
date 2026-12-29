import type { Metadata } from "next";
import Link from "next/link";
import { publishedServices } from "@/content/services/services";
import { RW_SERVICE_COPY } from "@/content/services/services.rw";
import { marketingUrl } from "@/components/marketing/marketing-content";

// Kinyarwanda services index. Noindex until the Kinyarwanda copy is reviewed.
const anyReviewed = Object.values(RW_SERVICE_COPY).some((s) => s.reviewed);

export const metadata: Metadata = {
  title: "Serivisi zo mu Kigali | Huza.app",
  description:
    "Shakisha umukozi wo mu rugo, umukozi ukora amasuku, umuteka, umwarimu, umupilombe n'umuhanga mu mashanyarazi i Kigali. Reba imyirondoro kuri Huza.",
  alternates: { canonical: marketingUrl("/rw/services") },
  robots: anyReviewed ? undefined : { index: false, follow: true },
};

export default function ServicesIndexRw() {
  const services = publishedServices().filter((s) => RW_SERVICE_COPY[s.slug]);
  return (
    <div lang="rw" className="mx-auto max-w-3xl px-5 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Serivisi zo mu Kigali</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-muted">
        Shakisha umukozi wo mu rugo, umukozi ukora amasuku, umuteka, umwarimu, umupilombe n'umuhanga mu
        mashanyarazi i Kigali. Reba imyirondoro kuri Huza, mwumvikane ku kazi mutaziguye.
      </p>
      <ul className="mt-10 divide-y divide-black/5">
        {services.map((s) => {
          const rw = RW_SERVICE_COPY[s.slug].copy;
          return (
            <li key={s.slug} className="py-4">
              <Link href={`/rw/services/${s.slug}`} className="text-lg font-semibold text-brand hover:underline">
                {rw.h1}
              </Link>
              <p className="mt-1 text-sm text-ink-muted">{rw.metaDescription}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
