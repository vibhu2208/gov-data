import { CategoryCards } from "@/components/CategoryCards";
import { JobList } from "@/components/JobList";
import { JsonLd } from "@/components/JsonLd";
import { HeroSearch, SectionHeading } from "@/components/public-ui";
import { copy, type Lang } from "@/lib/i18n";
import { countPublicJobsByType, listPublicJobs } from "@/lib/jobs";
import { absoluteUrl, SITE_NAME, SITE_TAGLINE_EN, SITE_TAGLINE_HI } from "@/lib/site";

export const dynamic = "force-dynamic";

type SearchParams = { lang?: string };

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const lang = (searchParams.lang === "hi" ? "hi" : "en") as Lang;
  const t = copy[lang];

  const [counts, jobs, admitCards, results] = await Promise.all([
    countPublicJobsByType(),
    listPublicJobs({ pageType: "job", take: 9 }),
    listPublicJobs({ pageType: "admit_card", take: 4 }),
    listPublicJobs({ pageType: "result", take: 4 }),
  ]);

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

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden bg-navy text-white">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(900px 320px at 8% -10%, rgba(139,62,47,0.38), transparent 55%), radial-gradient(700px 280px at 100% 0%, rgba(255,255,255,0.08), transparent 50%)",
          }}
        />
        <div className="site-container relative py-12 md:py-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
            {t.heroKicker}
          </p>
          <h1 className="max-w-3xl font-display text-3xl font-bold tracking-tight md:text-5xl md:leading-tight">
            {t.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
            {lang === "hi" ? SITE_TAGLINE_HI : t.latestJobsSub}
          </p>
          <HeroSearch lang={lang} />
          <ul className="mt-6 flex flex-wrap gap-2 text-xs font-medium">
            {[t.verifiedSources, t.lastCheckedDates, t.notGov].map((item) => (
              <li
                key={item}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-white/80"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CategoryCards lang={lang} counts={counts} />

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
        <div className="site-container grid gap-10 py-10 md:grid-cols-2 md:py-12">
          <div>
            <SectionHeading
              title={t.latestAdmitCards}
              href="/admit-card"
              lang={lang}
            />
            <JobList jobs={admitCards} lang={lang} columns="one" />
          </div>
          <div>
            <SectionHeading
              title={t.latestResults}
              href="/result"
              lang={lang}
            />
            <JobList jobs={results} lang={lang} columns="one" />
          </div>
        </div>
      </section>
    </>
  );
}
