import Link from "next/link";
import { publishedByLocale, blogPath } from "@/content/blog";
import { BLOG_STRINGS, blogDateFormatter } from "@/components/blog/blog-strings";
import { BlogIndexList, type BlogIndexItem } from "@/components/blog/blog-index-list";
import { APP_CONFIG } from "@/constant/app.config";

// Shared blog index body. `locale` picks the language of both the chrome and
// which articles are listed: /blog shows EN posts, /rw/blog shows RW posts.
export function BlogIndexView({ locale }: { locale: "en" | "rw" }) {
  const posts = publishedByLocale(locale);
  const s = BLOG_STRINGS[locale];
  const dateFmt = blogDateFormatter(locale);

  const items: BlogIndexItem[] = posts.map(({ meta }) => ({
    meta,
    href: blogPath(meta),
    dateLabel: dateFmt.format(new Date(meta.publishedAt)),
  }));

  return (
    <div lang={locale} className="mx-auto max-w-3xl px-5 py-16 sm:px-6">
      <h1 className="text-3xl font-black tracking-tight text-ink">{s.indexHeading}</h1>
      <p className="mt-3 text-ink-muted">{s.indexIntro}</p>

      {items.length === 0 ? (
        <p className="mt-12 rounded-2xl border border-black/5 bg-white p-6 text-sm text-ink-muted">
          {s.empty}
        </p>
      ) : (
        <BlogIndexList items={items} s={s} />
      )}

      {items.length > 0 && (
        <section className="mt-16 rounded-2xl bg-brand-dark px-6 py-8 text-white sm:flex sm:items-center sm:justify-between sm:gap-6">
          <h2 className="text-xl font-black tracking-tight">{s.indexCtaTitle}</h2>
          <Link
            href={APP_CONFIG.appUrl}
            className="mt-5 inline-flex shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-dark sm:mt-0"
          >
            {s.indexCtaButton}
          </Link>
        </section>
      )}
    </div>
  );
}
