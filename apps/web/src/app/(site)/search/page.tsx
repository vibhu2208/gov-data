import type { Metadata } from "next";
import type { PageType } from "@prisma/client";
import { Suspense } from "react";
import { FilterBar } from "@/components/FilterBar";
import { JobList } from "@/components/JobList";
import { PageHero } from "@/components/public-ui";
import { isAppPageType } from "@/lib/content/page-types";
import { departmentGroupBySlug } from "@/lib/department-groups";
import { copy, type Lang } from "@/lib/i18n";
import { listDepartments, listPublicJobs } from "@/lib/jobs";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  department?: string;
  state?: string;
  qualification?: string;
  type?: string;
  group?: string;
  lang?: string;
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const lang = (searchParams.lang === "hi" ? "hi" : "en") as Lang;
  const t = copy[lang];
  const pageType =
    searchParams.type && isAppPageType(searchParams.type)
      ? (searchParams.type as PageType)
      : undefined;
  const group = searchParams.group
    ? departmentGroupBySlug(searchParams.group)
    : null;

  const [departments, jobs] = await Promise.all([
    listDepartments(),
    listPublicJobs({
      q: searchParams.q,
      anyTerms: group?.terms,
      department: searchParams.department,
      state: searchParams.state,
      qualification: searchParams.qualification,
      pageType,
      take: 50,
    }),
  ]);

  return (
    <>
      <PageHero
        title={t.search}
        subtitle={
          searchParams.q
            ? lang === "hi"
              ? `“${searchParams.q}” के परिणाम`
              : `Results for “${searchParams.q}”`
            : group
              ? group.label[lang]
              : t.searchPlaceholder
        }
        meta={`${jobs.length} ${t.publishedLabel}`}
      />
      <div className="site-container space-y-6 py-8 md:py-10">
        <Suspense fallback={null}>
          <FilterBar departments={departments} />
        </Suspense>
        <JobList jobs={jobs} lang={lang} showTypeBadge />
      </div>
    </>
  );
}
