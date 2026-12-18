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
    <section className="border-b border-navy/5 bg-white">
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
      className="mt-4 flex w-full flex-col gap-1.5 rounded-2xl border border-navy/10 bg-white p-1.5 shadow-[0_10px_30px_rgba(16,31,64,0.08)] sm:mt-5 sm:flex-row sm:items-stretch sm:gap-2 sm:rounded-[1.2rem] sm:p-2"
      role="search"
    >
      {lang === "hi" ? <input type="hidden" name="lang" value="hi" /> : null}
      <label className="flex min-w-0 flex-[1.35] flex-col justify-center px-3 py-1.5 sm:px-4 sm:py-2">
        <span className="text-[11px] font-medium text-charcoal/50 sm:text-xs">{t.heroSearchWhat}</span>
        <input
          id="home-search"
          name="q"
          type="search"
          placeholder={t.heroSearchWhatPlaceholder}
          className="mt-0.5 min-w-0 bg-transparent text-sm font-medium text-navy outline-none placeholder:font-normal placeholder:text-charcoal/40 sm:text-[15px]"
        />
      </label>
      <div className="mx-1 hidden w-px self-stretch bg-navy/10 sm:block" aria-hidden="true" />
      <label className="flex min-w-0 flex-1 flex-col justify-center border-t border-navy/10 px-3 py-1.5 sm:border-t-0 sm:px-4 sm:py-2">
        <span className="text-[11px] font-medium text-charcoal/50 sm:text-xs">{t.heroSearchWhere}</span>
        <input
          id="home-search-state"
          name="state"
          type="text"
          placeholder={t.heroSearchWherePlaceholder}
          className="mt-0.5 min-w-0 bg-transparent text-sm font-medium text-navy outline-none placeholder:font-normal placeholder:text-charcoal/40 sm:text-[15px]"
        />
      </label>
      <button
        type="submit"
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-terracotta px-5 text-sm font-semibold text-white transition hover:bg-[#8f4633] focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 sm:my-0.5 sm:h-auto sm:min-w-[7.5rem] sm:rounded-2xl sm:px-6"
      >
        {t.heroSearchCta}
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
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="font-display text-2xl font-bold tracking-tight text-navy">
        {title}
      </h2>
      {href ? (
        <Link
          href={langHref(href, lang)}
          className="shrink-0 text-sm font-semibold text-terracotta underline-offset-4 transition hover:underline"
        >
          {linkLabel || t.viewAll} →
        </Link>
      ) : null}
    </div>
  );
}

export function ListingEmpty({ message, hint }: { message: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-navy/15 bg-white px-6 py-12 text-center shadow-sm">
      <p className="text-sm font-medium text-navy">{message}</p>
      {hint ? <p className="mt-2 text-sm text-charcoal/70">{hint}</p> : null}
    </div>
  );
}
