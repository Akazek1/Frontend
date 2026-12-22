import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import {
  appLink,
  publishedServices,
  type ServiceArrangement,
  type ServiceCopy,
  type ServiceEntry,
} from "@/content/services/services";
import { RW_SERVICE_COPY } from "@/content/services/services.rw";
import { APP_CONFIG } from "@/constant/app.config";
import { marketingUrl } from "@/components/marketing/marketing-content";

// One template for every generated service page, in both languages. Server-
// rendered, no JavaScript or login needed to read it. Provider listings are
// never shown here.

type Lang = "en" | "rw";

const LABELS = {
  en: {
    services: "Services",
    browse: "Browse profiles in the app",
    post: "Post a job",
    also: "Also searched in Kinyarwanda",
    includes: "What it includes",
    whoFor: "Who it is for",
    arrangements: "Arrangements",
    districts: "Districts covered",
    how: "How it works",
    howSteps: [
      "Compare worker profiles in the Huza app.",
      "Send a message to the workers you are interested in.",
      "Agree the details, the price and the start date with them directly.",
    ],
    verifiedHeading: "What the Verified badge means",
    verified:
      "Providers with a Verified badge uploaded their ID and Huza checked it. ID review is not a criminal background check.",
    questions: "Questions",
    related: "Related services",
    breadcrumb: "Breadcrumb",
    arrangement: { "live-in": "Live-in", "part-time": "Part-time", "full-time": "Full-time" },
  },
  rw: {
    services: "Serivisi",
    browse: "Reba imyirondoro muri porogaramu",
    post: "Tanga akazi",
    also: "",
    includes: "Ibyo irimo",
    whoFor: "Ku bantu",
    arrangements: "Uburyo bw'akazi",
    districts: "Uturere",
    how: "Uko bikora",
    howSteps: [
      "Reba imyirondoro y'abakozi muri porogaramu ya Huza.",
      "Ohereza ubutumwa abakozi ushaka.",
      "Mwumvikane ku kazi, igiciro n'itangira ryako mutaziguye.",
    ],
    verifiedHeading: "Icyo ikimenyetso cya Verified gisobanura",
    verified:
      "Abakozi bafite ikimenyetso cya Verified batanze indangamuntu yabo, Huza iyisuzuma. Gusuzuma indangamuntu si isuzuma ry'ibyaha.",
    questions: "Ibibazo",
    related: "Izindi serivisi",
    breadcrumb: "Inzira",
    arrangement: { "live-in": "Kuba mu rugo", "part-time": "Igihe gito", "full-time": "Igihe cyose" },
  },
} as const;

function ctaHref(entry: ServiceEntry, post: boolean) {
  if (post) {
    return `${APP_CONFIG.appUrl}/post-job?utm_source=huza-site&utm_medium=service-page&utm_campaign=${entry.utmCampaign}`;
  }
  return appLink(entry);
}

export function ServicePageView({
  entry,
  copy,
  lang,
}: {
  entry: ServiceEntry;
  copy: ServiceCopy;
  lang: Lang;
}) {
  const L = LABELS[lang];
  const base = lang === "rw" ? "/rw/services" : "/services";
  const url = marketingUrl(`${base}/${entry.slug}`);
  const related = entry.related
    .map((slug) => publishedServices().find((s) => s.slug === slug))
    .filter((s): s is ServiceEntry => Boolean(s));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: APP_CONFIG.seoName, item: marketingUrl(lang === "rw" ? "/rw" : "/") },
      { "@type": "ListItem", position: 2, name: L.services, item: marketingUrl(base) },
      { "@type": "ListItem", position: 3, name: copy.h1, item: url },
    ],
  };

  return (
    <article lang={lang} className="mx-auto max-w-3xl px-5 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbJsonLd, faqJsonLd]) }}
      />

      <nav aria-label={L.breadcrumb} className="mb-6 text-sm text-ink-subtle">
        <Link href={base} className="hover:text-brand">
          {L.services}
        </Link>
        <span className="mx-2">/</span>
        <span>{copy.h1}</span>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{copy.h1}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-muted">{copy.intro}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={ctaHref(entry, false)}
          className="inline-flex items-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
        >
          {L.browse}
        </a>
        <a
          href={ctaHref(entry, true)}
          className="inline-flex items-center rounded-full border border-brand px-6 py-3 text-sm font-semibold text-brand hover:bg-brand/5"
        >
          {L.post}
        </a>
      </div>

      {lang === "en" && entry.rwPhrases.length > 0 && (
        <section className="mt-8" lang="rw">
          <h2 className="text-base font-semibold text-ink">{L.also}</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {entry.rwPhrases.map((p) => (
              <li key={p} className="rounded-full bg-surface px-3 py-1 text-sm text-ink-muted">
                {p}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink">{L.includes}</h2>
        <p className="mt-3 leading-relaxed text-ink-muted">{copy.includes}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">{L.whoFor}</h2>
        <p className="mt-3 leading-relaxed text-ink-muted">{copy.whoFor}</p>
      </section>

      {entry.arrangements.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-ink">{L.arrangements}</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-ink-muted">
            {entry.arrangements.map((a: ServiceArrangement) => (
              <li key={a}>{L.arrangement[a]}</li>
            ))}
          </ul>
        </section>
      )}

      {entry.districts.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-ink">{L.districts}</h2>
          <p className="mt-3 text-ink-muted">{entry.districts.join(", ")}</p>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">{L.how}</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink-muted">
          {L.howSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="mt-10 rounded-2xl bg-surface p-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">
          <BadgeCheck className="h-5 w-5 text-brand" aria-hidden="true" />
          {L.verifiedHeading}
        </h2>
        <p className="mt-3 leading-relaxed text-ink-muted">{L.verified}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">{L.questions}</h2>
        <dl className="mt-4 space-y-5">
          {copy.faqs.map((f) => (
            <div key={f.q}>
              <dt className="font-semibold text-ink">{f.q}</dt>
              <dd className="mt-1 leading-relaxed text-ink-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-ink">{L.related}</h2>
          <ul className="mt-3 space-y-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`${base}/${r.slug}`} className="text-brand hover:underline">
                  {lang === "rw" ? RW_SERVICE_COPY[r.slug]?.copy.h1 ?? r.en.h1 : r.en.h1}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
