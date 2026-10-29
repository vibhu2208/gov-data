import Link from "next/link";
import type { PageType } from "@prisma/client";
import { PAGE_TYPE_LABEL } from "@/lib/content/page-types";
import {
  contentPath,
  fieldNum,
  fieldStr,
  formatDate,
  type JobFields,
} from "@/lib/jobs";
import { copy, langHref, type Lang } from "@/lib/i18n";

type Props = {
  slug: string;
  title: string;
  department: string | null;
  pageType: PageType;
  status: string;
  verifiedAt: Date | null;
  fields: JobFields;
  lang?: Lang;
  showTypeBadge?: boolean;
};

export function JobCard({
  slug,
  title,
  department,
  pageType,
  status,
  verifiedAt,
  fields,
  lang = "en",
  showTypeBadge = false,
}: Props) {
  const t = copy[lang];
  const lastDate = fieldStr(
    fields,
    "lastDate",
    "applicationEnd",
    "examDate",
    "resultDate"
  );
  const vacancies = fieldNum(fields, "vacanciesTotal", "vacancies");
  const href = langHref(contentPath(pageType, slug), lang);

  return (
    <Link
      href={href}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-terracotta/35 hover:shadow-md"
    >
      <span className="absolute inset-y-0 left-0 w-1 bg-terracotta/80" aria-hidden="true" />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {showTypeBadge ? (
          <span className="rounded-full bg-navy/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-navy">
            {PAGE_TYPE_LABEL[pageType][lang]}
          </span>
        ) : null}
        {status === "closed" && (
          <span className="rounded-full bg-charcoal/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-charcoal">
            {t.closed}
          </span>
        )}
        {department && (
          <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-medium text-navy">
            {department}
          </span>
        )}
      </div>
      <h3 className="line-clamp-3 text-base font-semibold leading-snug text-navy transition group-hover:text-terracotta">
        {title}
      </h3>
      {(lastDate || vacancies != null) && (
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          {lastDate ? (
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wide text-charcoal/55">
                {t.lastDate}
              </dt>
              <dd className="mt-0.5 font-semibold text-charcoal">
                {formatDate(lastDate)}
              </dd>
            </div>
          ) : null}
          {vacancies != null ? (
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wide text-charcoal/55">
                {t.vacancies}
              </dt>
              <dd className="mt-0.5 font-semibold text-charcoal">{vacancies}</dd>
            </div>
          ) : null}
        </dl>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-charcoal/70">
        <span>
          {verifiedAt
            ? `${t.lastVerified}: ${formatDate(verifiedAt)}`
            : "\u00a0"}
        </span>
        <span className="font-semibold text-terracotta">
          {t.viewDetails} →
        </span>
      </div>
    </Link>
  );
}
