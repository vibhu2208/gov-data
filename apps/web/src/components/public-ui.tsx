import type { ReactNode } from "react";
import Link from "next/link";
import { copy, langHref, type Lang } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/site";

export function PageHero({
  kicker = SITE_NAME,
  title,
  subtitle,
  meta,
  children,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  meta?: string;
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-navy/5 bg-ivory">
      <div className="site-container py-10 md:py-12">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
          {kicker}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-charcoal/80">
            {subtitle}
          </p>
        ) : null}
        {meta ? (
          <p className="mt-3 text-sm font-medium text-navy/70">{meta}</p>
        ) : null}
        {children}
      </div>
    </section>
  );
}

export function HeroSearch({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <form
      action="/search"
      method="get"
      className="mt-8 flex w-full max-w-xl overflow-hidden rounded-xl border border-white/15 bg-white shadow-lg shadow-navy/20"
    >
      {lang === "hi" ? <input type="hidden" name="lang" value="hi" /> : null}
      <label className="sr-only" htmlFor="home-search">
        {t.search}
      </label>
      <input
        id="home-search"
        name="q"
        type="search"
        placeholder={t.searchPlaceholder}
        className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm text-charcoal outline-none placeholder:text-charcoal/50"
      />
      <button
        type="submit"
        className="shrink-0 bg-terracotta px-5 text-sm font-semibold text-white transition hover:bg-terracotta/90"
      >
        {t.search}
      </button>
    </form>
  );
}

export function SectionHeading({
  title,
  href,
  lang,
  linkLabel,
}: {
  title: string;
  href?: string;
  lang: Lang;
  linkLabel?: string;
}) {
  const t = copy[lang];
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="font-display text-2xl font-bold text-navy">{title}</h2>
      {href ? (
        <Link
          href={langHref(href, lang)}
          className="shrink-0 text-sm font-semibold text-terracotta underline-offset-4 hover:underline"
        >
          {linkLabel || t.viewAll} →
        </Link>
      ) : null}
    </div>
  );
}

export function ListingEmpty({ message, hint }: { message: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-navy/15 bg-white px-6 py-12 text-center">
      <p className="text-sm font-medium text-navy">{message}</p>
      {hint ? <p className="mt-2 text-sm text-charcoal/70">{hint}</p> : null}
    </div>
  );
}
