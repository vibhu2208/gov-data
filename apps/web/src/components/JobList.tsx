import type { PageType } from "@prisma/client";
import { JobCard } from "@/components/JobCard";
import { ListingEmpty } from "@/components/public-ui";
import { copy, type Lang } from "@/lib/i18n";

type ListJob = {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  pageType: PageType;
  status: string;
  verifiedAt: Date | null;
  fields: unknown;
};

export function JobList({
  jobs,
  lang,
  showTypeBadge = false,
  columns = "default",
}: {
  jobs: ListJob[];
  lang: Lang;
  showTypeBadge?: boolean;
  columns?: "default" | "two" | "one";
}) {
  const t = copy[lang];

  if (jobs.length === 0) {
    return <ListingEmpty message={t.noItems} hint={t.noItemsHint} />;
  }

  const grid =
    columns === "one"
      ? "grid gap-3"
      : columns === "two"
        ? "grid gap-4 sm:grid-cols-2"
        : "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

  return (
    <div className={grid}>
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          slug={job.slug}
          title={job.title}
          department={job.department}
          pageType={job.pageType}
          status={job.status}
          verifiedAt={job.verifiedAt}
          fields={(job.fields as Record<string, unknown>) || {}}
          lang={lang}
          showTypeBadge={showTypeBadge}
        />
      ))}
    </div>
  );
}
