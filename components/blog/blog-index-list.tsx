"use client";

import Link from "next/link";
import { useState } from "react";
import type { BlogCategory, BlogPostMeta } from "@/content/blog/types";
import type { BlogStrings } from "@/components/blog/blog-strings";

export interface BlogIndexItem {
  meta: BlogPostMeta;
  href: string;
  /** Date already formatted on the server, so it matches on hydration. */
  dateLabel: string;
}

const CATEGORY_ORDER: BlogCategory[] = ["hiring", "repairs", "safety", "workers"];

// Filter chips + featured card + "Latest articles" list. Filtering is local
// state; the items are plain data, so they can cross the server/client line.
export function BlogIndexList({
  items,
  s,
}: {
  items: BlogIndexItem[];
  s: BlogStrings;
}) {
  const [active, setActive] = useState<BlogCategory | "all">("all");

  // Only offer chips for categories that have at least one post.
  const present = CATEGORY_ORDER.filter((c) => items.some((i) => i.meta.category === c));
  const visible =
    active === "all" ? items : items.filter((i) => i.meta.category === active);
  const [featured, ...latest] = visible;

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2" role="group">
        {(["all", ...present] as const).map((key) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActive(key)}
              className={[
                "rounded-full border px-4 py-1.5 text-sm transition",
                isActive
                  ? "border-brand bg-brand text-white"
                  : "border-black/10 bg-white text-ink hover:border-brand/40",
              ].join(" ")}
            >
              {key === "all" ? s.filterAll : s.categories[key]}
            </button>
          );
        })}
      </div>

      {!featured ? (
        <p className="mt-12 rounded-2xl border border-black/5 bg-white p-6 text-sm text-ink-muted">
          {s.empty}
        </p>
      ) : (
        <>
          <div className="mt-10">
            <ArticleCard item={featured} s={s} />
          </div>

          {latest.length > 0 && (
            <section className="mt-12">
              <h2 className="border-b border-black/10 pb-3 text-xl font-bold text-ink">
                {s.latestHeading}
              </h2>
              <ul className="mt-6 space-y-6">
                {latest.map((item) => (
                  <li key={item.meta.slug}>
                    <ArticleCard item={item} s={s} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}

function ArticleCard({ item, s }: { item: BlogIndexItem; s: BlogStrings }) {
  const { meta, href, dateLabel } = item;
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm md:flex-row">
      {meta.heroImage && (
        <Link href={href} className="md:w-1/2 md:shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- static asset */}
          <img
            src={meta.heroImage}
            alt={meta.heroImageAlt ?? ""}
            width={1200}
            height={630}
            loading="lazy"
            className="aspect-[40/21] h-full w-full object-cover"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-6">
        <span className="w-fit rounded-full bg-brand px-3 py-1 text-xs font-medium text-white">
          {s.categories[meta.category]}
        </span>
        <h3 className="mt-3 text-xl font-bold leading-snug text-ink">
          <Link href={href} className="hover:text-brand">
            {meta.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{meta.description}</p>
        <p className="mt-3 text-xs text-ink-subtle">
          {dateLabel}
          {meta.readMinutes ? ` · ${s.minRead.replace("{n}", String(meta.readMinutes))}` : ""}
        </p>
        <Link href={href} className="mt-auto pt-5 text-sm font-medium text-brand hover:text-brand-dark">
          {s.readArticle} →
        </Link>
      </div>
    </article>
  );
}
