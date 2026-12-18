import Image from "next/image";
import { JobList } from "@/components/JobList";
import { JsonLd } from "@/components/JsonLd";
import { AgencySlider } from "@/components/home/AgencySlider";
import { DateListing } from "@/components/home/DateListing";
import { DepartmentBrowse } from "@/components/home/DepartmentBrowse";
import { PopularExams } from "@/components/home/PopularExams";
import { PromoBanners } from "@/components/home/PromoBanners";
import { QualificationBrowse } from "@/components/home/QualificationBrowse";
import { QuickAccessCards } from "@/components/home/QuickAccessCards";
import { HeroSearch, SectionHeading } from "@/components/public-ui";
import { DEPARTMENT_GROUPS, matchesDepartmentGroup } from "@/lib/department-groups";
import { listClosingSoon, listUpcomingExams } from "@/lib/home-dates";
import { copy, langHref, type Lang } from "@/lib/i18n";
import {
  countPublicJobsByType,
  listDepartmentSummaries,
  listPublicJobs,
  type PublicJob,
} from "@/lib/jobs";
import { absoluteUrl, SITE_NAME, SITE_TAGLINE_EN } from "@/lib/site";
import Link from "next/link";

export const dynamic = "force-dynamic";

type SearchParams = { lang?: string };

async function loadHomeData() {
  try {
    const [counts, jobs, admitCards, results, updates, departments, catalog] =
      await Promise.all([
        countPublicJobsByType(),
        listPublicJobs({ pageType: "job", take: 9 }),
        listPublicJobs({ pageType: "admit_card", take: 6 }),
        listPublicJobs({ pageType: "result", take: 6 }),
        listPublicJobs({
          pageTypes: ["important_information", "notice"],
          take: 6,
        }),
        listDepartmentSummaries(12),
        listPublicJobs({ take: 200 }),
      ]);
    return {
      counts,
      jobs,
      admitCards,
      results,
      updates,
      departments,
      catalog,
    };
  } catch {
    return {
      counts: {},
      jobs: [],
      admitCards: [],
      results: [],
      updates: [],
      departments: [],
      catalog: [] as PublicJob[],
    };
  }
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const lang = (searchParams.lang === "hi" ? "hi" : "en") as Lang;
  const t = copy[lang];
  const { counts, jobs, admitCards, results, updates, departments, catalog } =
    await loadHomeData();
  const upcomingExams = listUpcomingExams(catalog, 6);
  const closingSoon = listClosingSoon(catalog, 6);
  const groupCounts = Object.fromEntries(
    DEPARTMENT_GROUPS.map((group) => [
      group.slug,
      catalog.filter((job) =>
        matchesDepartmentGroup(group, job.title, job.department)
      ).length,
    ])
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: SITE_NAME,
        url: absoluteUrl("/"),
        logo: absoluteUrl("/brand/logo-large.png"),
        description: SITE_TAGLINE_EN,
      },
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: absoluteUrl("/"),
        potentialAction: {
          "@type": "SearchAction",
          target: `${absoluteUrl("/search")}?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  const quickLinks = [
    { href: "/jobs", label: t.jobs },
    { href: "/admit-card", label: t.admitCards },
    { href: "/result", label: t.results },
    { href: "/exam/ssc-cgl", label: "SSC CGL" },
    { href: "/exam/upsc-cse", label: "UPSC CSE" },
    { href: "/exam/ibps-po", label: "IBPS PO" },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden bg-navy text-white">
        <Image
          src="/Indian Parliament Under Blue Skies.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[82%_58%] md:object-[78%_52%]"
        />
        <div
          className="hero-split pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
        <div className="hero-container relative pb-6 pt-7 sm:pb-8 sm:pt-9 md:pb-9 md:pt-10">
          <div className="w-full max-w-none sm:max-w-md md:max-w-lg lg:max-w-[32rem]">
            <h1 className="font-display text-[1.65rem] font-extrabold leading-[1.12] tracking-tight text-white sm:text-[2rem] md:text-[2.45rem] md:leading-[1.08]">
              {t.heroTitleLead}
            </h1>
            <p
              className={`mt-0.5 text-[1.55rem] leading-tight text-terracotta sm:text-[1.85rem] md:text-[2.2rem] ${
                lang === "hi" ? "font-semibold" : "font-serif italic"
              }`}
            >
              {t.heroTitleAccent}
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85 sm:text-[0.95rem] md:text-base">
              {t.heroSubtitle}
              <br />
              {t.heroSubtitleMore}
            </p>
            <HeroSearch lang={lang} />
            <div className="mt-3.5 flex flex-wrap gap-2">
              {quickLinks.map((item) => (
                <Link
                  key={item.href}
                  href={langHref(item.href, lang)}
                  className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white shadow-sm backdrop-blur-sm transition hover:border-white/40 hover:bg-white/15 sm:text-sm"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <p className="mt-3.5 flex items-start gap-2 text-xs text-white/70 sm:text-sm">
              <span className="mt-0.5 text-terracotta" aria-hidden="true">
                ✓
              </span>
              <span>{t.heroTrustLine}</span>
            </p>
          </div>
          <PromoBanners lang={lang} />
        </div>
      </section>

      <AgencySlider lang={lang} />

      <QuickAccessCards lang={lang} counts={counts} />

      <section className="border-t border-navy/5 bg-white">
        <div className="site-container py-10 md:py-12">
          <SectionHeading
            title={t.latestRecruitments}
            href="/jobs"
            lang={lang}
          />
          <JobList jobs={jobs} lang={lang} />
        </div>
      </section>

      <section className="border-t border-navy/5">
        <div className="site-container py-10 md:py-12">
          <SectionHeading
            title={t.importantUpdates}
            href="/important-information"
            lang={lang}
          />
          <p className="-mt-3 mb-6 max-w-2xl text-sm leading-relaxed text-charcoal/75">
            {t.importantUpdatesSub}
          </p>
          <JobList jobs={updates} lang={lang} showTypeBadge />
        </div>
      </section>

      <section className="border-t border-navy/5 bg-white">
        <div className="site-container py-10 md:py-12">
          <SectionHeading title={t.examCalendar} lang={lang} />
          <p className="-mt-3 mb-6 max-w-2xl text-sm leading-relaxed text-charcoal/75">
            {t.examCalendarSub}
          </p>
          <DateListing
            jobs={upcomingExams}
            lang={lang}
            dateHeading={t.examDate}
            emptyMessage={t.examCalendarEmpty}
            emptyHint={t.noItemsHint}
          />
        </div>
      </section>

      <section className="border-t border-navy/5">
        <div className="site-container py-10 md:py-12">
          <SectionHeading
            title={t.latestAdmitCards}
            href="/admit-card"
            lang={lang}
          />
          <JobList jobs={admitCards} lang={lang} />
        </div>
      </section>

      <section className="border-t border-navy/5 bg-white">
        <div className="site-container py-10 md:py-12">
          <SectionHeading
            title={t.latestResults}
            href="/result"
            lang={lang}
          />
          <JobList jobs={results} lang={lang} />
        </div>
      </section>

      <section className="border-t border-navy/5">
        <div className="site-container py-10 md:py-12">
          <SectionHeading title={t.closingSoon} href="/jobs" lang={lang} />
          <p className="-mt-3 mb-6 max-w-2xl text-sm leading-relaxed text-charcoal/75">
            {t.closingSoonSub}
          </p>
          <DateListing
            jobs={closingSoon}
            lang={lang}
            dateHeading={t.lastDate}
            emptyMessage={t.closingSoonEmpty}
            emptyHint={t.noItemsHint}
          />
        </div>
      </section>

      <QualificationBrowse lang={lang} />
      <DepartmentBrowse
        lang={lang}
        departments={departments}
        groupCounts={groupCounts}
      />
      <PopularExams lang={lang} />
    </>
  );
}
