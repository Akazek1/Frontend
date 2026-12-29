import Link from "next/link";
import { marketingUrl } from "@/components/marketing/marketing-content";
import { blogPostJsonLd } from "@/lib/marketing-jsonld";
import { Prose } from "@/components/blog/prose";
import { blogPath, blogIndexPath, blogLanguagePaths, type BlogPost } from "@/content/blog";
import { BLOG_STRINGS, blogDateFormatter } from "@/components/blog/blog-strings";
import { APP_CONFIG } from "@/constant/app.config";
import { fetchSupportPhone } from "@/lib/support-phone";

// Shared article body. Chrome language follows the article's own locale, so a
// Kinyarwanda article always renders Kinyarwanda breadcrumb / dates.
export async function BlogArticleView({ post }: { post: BlogPost }) {
  const { meta, Body } = post;
  const locale = meta.locale;
  const s = BLOG_STRINGS[locale];
  const dateFmt = blogDateFormatter(locale);
  const isDraft = meta.status !== "published";

  return (
    <article lang={locale} className="mx-auto max-w-3xl px-5 py-16 sm:px-6">
      {!isDraft && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              blogPostJsonLd({
                slug: meta.slug,
                title: meta.title,
                description: meta.description,
                locale,
                publishedAt: meta.publishedAt,
                updatedAt: meta.updatedAt,
                image: meta.heroImage ? marketingUrl(meta.heroImage) : undefined,
                telephone: await fetchSupportPhone(),
              }),
            ).replace(/</g, "\\u003c"),
          }}
        />
      )}

      {!isDraft && meta.faqs && meta.faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: meta.faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}

      {isDraft && (
        <p className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-900">
          Draft: not indexed or linked publicly.
        </p>
      )}

      <nav className="text-xs text-ink-subtle">
        <Link href={blogIndexPath(locale)} className="hover:text-brand">
          {s.breadcrumb}
        </Link>
        <span className="mx-1.5">/</span>
        <span>{meta.title}</span>
      </nav>

      <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl">
        {meta.title}
      </h1>
      <p className="mt-3 text-sm text-ink-subtle">
        {dateFmt.format(new Date(meta.publishedAt))}
        {meta.readMinutes ? ` · ${s.minRead.replace("{n}", String(meta.readMinutes))}` : ""}
      </p>

      {meta.heroImage && (
        // eslint-disable-next-line @next/next/no-img-element -- static asset,
        // images.unoptimized is on; plain <img> avoids the next/image runtime.
        <img
          src={meta.heroImage}
          alt={meta.heroImageAlt ?? ""}
          width={1600}
          height={840}
          className="mt-8 aspect-[40/21] w-full rounded-2xl object-cover ring-1 ring-black/5"
        />
      )}

      {meta.quickAnswer && (
        <aside className="mt-8 rounded-2xl border-l-4 border-brand bg-brand/5 p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-dark">
            {s.quickAnswer}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink">{meta.quickAnswer}</p>
        </aside>
      )}

      <div className="mt-10">
        <Prose>
          <Body />
        </Prose>
      </div>

      {meta.faqs && meta.faqs.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-black tracking-tight text-ink">{s.faqHeading}</h2>
          <div className="divide-y divide-black/10 rounded-2xl border border-black/10">
            {meta.faqs.map((f) => (
              <details key={f.question} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-ink">
                  {f.question}
                  <span aria-hidden className="text-ink-subtle transition group-open:rotate-180">
                    ⌄
                  </span>
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {meta.related && meta.related.length > 0 && (
        <nav aria-labelledby="related-heading" className="mt-12 border-t border-black/10 pt-8">
          <h2 id="related-heading" className="text-lg font-bold text-ink">
            {s.relatedHeading}
          </h2>
          <ul className="mt-3 space-y-2 text-[15px]">
            {meta.related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="font-medium text-brand underline underline-offset-2">
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {meta.cta && (
        <section className="mt-12 rounded-2xl bg-brand-dark px-6 py-8 text-center text-white">
          {meta.cta.title && <h2 className="text-xl font-black tracking-tight">{meta.cta.title}</h2>}
          {meta.cta.body && (
            <p className="mx-auto mt-2 max-w-md text-sm text-white/80">{meta.cta.body}</p>
          )}
          <a
            href={APP_CONFIG.appUrl}
            rel="noopener"
            className="mt-5 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-dark"
          >
            {meta.cta.button}
          </a>
        </section>
      )}
    </article>
  );
}

/** Metadata builder shared by the /blog and /rw/blog article routes. */
export function blogArticleMetadata(post: BlogPost) {
  const { meta } = post;
  const url = marketingUrl(blogPath(meta));
  const isDraft = meta.status !== "published";

  const paths = blogLanguagePaths(meta);
  const languages =
    paths &&
    Object.fromEntries(Object.entries(paths).map(([lang, path]) => [lang, marketingUrl(path)]));

  return {
    title: `${meta.title} | Huza App`,
    description: meta.description,
    keywords: meta.keywords,
    alternates: { canonical: url, languages },
    robots: isDraft ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article" as const,
      title: meta.title,
      description: meta.description,
      url,
      locale: meta.locale === "rw" ? "rw_RW" : "en_RW",
      publishedTime: meta.publishedAt,
      modifiedTime: meta.updatedAt ?? meta.publishedAt,
      ...(meta.heroImage
        ? {
            images: [
              {
                url: marketingUrl(meta.heroImage),
                width: 1600,
                height: 840,
                alt: meta.heroImageAlt ?? meta.title,
              },
            ],
          }
        : {}),
    },
    ...(meta.heroImage
      ? {
          twitter: {
            card: "summary_large_image" as const,
            title: meta.title,
            description: meta.description,
            images: [marketingUrl(meta.heroImage)],
          },
        }
      : {}),
  };
}
