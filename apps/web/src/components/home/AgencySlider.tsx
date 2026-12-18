import Link from "next/link";
import { AGENCY_SLIDES } from "@/lib/agencies";
import { copy, langHref, type Lang } from "@/lib/i18n";

export function AgencySlider({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const loop = [...AGENCY_SLIDES, ...AGENCY_SLIDES];

  return (
    <section className="border-b border-navy/5 bg-white" aria-label={t.agencySlider}>
      <div className="site-container pt-6 pb-2 text-center md:pt-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/45 sm:text-xs">
          {t.agencySlider}
        </p>
      </div>
      <div className="agency-marquee relative overflow-hidden py-4 md:py-5">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-16" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-16" />
        <div className="agency-marquee-track flex w-max items-center gap-8 sm:gap-12 md:gap-14">
          {loop.map((agency, index) => (
            <Link
              key={`${agency.id}-${index}`}
              href={langHref(agency.href, lang)}
              className="group flex shrink-0 items-center gap-2.5 text-navy/70 transition hover:text-navy"
              aria-label={agency.label[lang]}
              tabIndex={index >= AGENCY_SLIDES.length ? -1 : undefined}
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy/[0.07] text-[10px] font-bold tracking-wide text-navy transition group-hover:bg-terracotta/15 group-hover:text-terracotta sm:h-9 sm:w-9 sm:text-[11px]">
                {agency.short.slice(0, 4)}
              </span>
              <span className="whitespace-nowrap text-sm font-semibold tracking-tight sm:text-[15px]">
                {agency.short}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
