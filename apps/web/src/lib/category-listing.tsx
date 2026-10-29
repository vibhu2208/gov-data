import type { Metadata } from "next";
import type { PageType } from "@prisma/client";
import { JobList } from "@/components/JobList";
import { PageHero } from "@/components/public-ui";
import { PUBLIC_CATEGORIES } from "@/lib/categories";
import { PAGE_TYPE_LABEL, PAGE_TYPE_PATH } from "@/lib/content/page-types";
import { copy, langHref, type Lang } from "@/lib/i18n";
import { countPublicJobs, listPublicJobs } from "@/lib/jobs";
import { SITE_NAME } from "@/lib/site";

function listingTitle(pageType: PageType, lang: Lang) {
  const category = PUBLIC_CATEGORIES.find((item) => item.id === pageType);
  return category ? category.label[lang] : PAGE_TYPE_LABEL[pageType][lang];
}

const PAGE_SIZE = 24;

export function categoryListingMetadata(
  pageType: PageType,
  lang: Lang = "en"
): Metadata {
  const label = listingTitle(pageType, lang);
  return {
    title: label,
    description: `${label} — verified official updates on ${SITE_NAME}.`,
  };
}

export async function CategoryListingPage({
  pageType,
  searchParams,
  subtitle,
  listingPath,
}: {
  pageType: PageType;
  searchParams: { lang?: string; page?: string };
  subtitle?: string;
  listingPath?: string;
}) {
  const lang = (searchParams.lang === "hi" ? "hi" : "en") as Lang;
  const t = copy[lang];
  const label = listingTitle(pageType, lang);
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const skip = (page - 1) * PAGE_SIZE;

  const [jobs, total] = await Promise.all([
    listPublicJobs({ pageType, take: PAGE_SIZE, skip }),
    countPublicJobs({ pageType }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const base = listingPath || PAGE_TYPE_PATH[pageType];
  const defaultSubtitle =
    lang === "hi"
      ? "प्रत्येक आइटम अपनी समर्पित विवरण पृष्ठ पर खुलता है।"
      : "Each item links to its dedicated detail page.";

  return (
    <>
      <PageHero
        title={label}
        subtitle={subtitle || defaultSubtitle}
        meta={`${total} ${t.publishedLabel}`}
      />

      <section className="site-container py-8 md:py-10">
        <JobList jobs={jobs} lang={lang} />

        {totalPages > 1 ? (
          <nav
            className="mt-10 flex items-center justify-center gap-3 text-sm"
            aria-label="Pagination"
          >
            {page > 1 ? (
              <a
                className="rounded-lg border border-navy/15 bg-white px-4 py-2 font-medium text-navy shadow-sm hover:border-terracotta/40"
                href={langHref(`${base}?page=${page - 1}`, lang)}
              >
                {lang === "hi" ? "पिछला" : "Previous"}
              </a>
            ) : null}
            <span className="text-charcoal/70">
              {page} / {totalPages}
            </span>
            {page < totalPages ? (
              <a
                className="rounded-lg border border-navy/15 bg-white px-4 py-2 font-medium text-navy shadow-sm hover:border-terracotta/40"
                href={langHref(`${base}?page=${page + 1}`, lang)}
              >
                {lang === "hi" ? "अगला" : "Next"}
              </a>
            ) : null}
          </nav>
        ) : null}
      </section>
    </>
  );
}
