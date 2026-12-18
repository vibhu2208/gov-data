import Link from "next/link";
import { ListingEmpty } from "@/components/public-ui";
import { parseExactDate, type DatedJob } from "@/lib/home-dates";
import { contentPath, formatDate } from "@/lib/jobs";
import { copy, langHref, type Lang } from "@/lib/i18n";

export function DateListing({
  jobs,
  lang,
  dateHeading,
  emptyMessage,
  emptyHint,
}: {
  jobs: DatedJob[];
  lang: Lang;
  dateHeading: string;
  emptyMessage: string;
  emptyHint?: string;
}) {
  const t = copy[lang];

  if (jobs.length === 0) {
    return <ListingEmpty message={emptyMessage} hint={emptyHint} />;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-card">
      <ul className="divide-y divide-navy/10">
        {jobs.map((job) => {
          const href = langHref(contentPath(job.pageType, job.slug), lang);
          const exact = parseExactDate(job.dateLabel);
          const shownDate = exact ? formatDate(exact) : job.dateLabel;
          return (
            <li key={job.id}>
              <Link
                href={href}
                className="flex flex-col gap-3 px-4 py-4 transition hover:bg-ivory sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-snug text-navy">
                    {job.title}
                  </span>
                  {job.department ? (
                    <span className="mt-1 block text-xs text-charcoal/65">
                      {job.department}
                    </span>
                  ) : null}
                </span>
                <span className="flex min-w-0 items-start justify-between gap-4 sm:max-w-[18rem] sm:flex-col sm:items-end">
                  <span className="min-w-0 text-left sm:text-right">
                    <span className="block text-[11px] font-medium uppercase tracking-wide text-charcoal/55">
                      {dateHeading}
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold leading-snug text-terracotta">
                      {shownDate === "—" ? job.dateLabel : shownDate}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-navy">
                    {t.viewDetails} →
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
