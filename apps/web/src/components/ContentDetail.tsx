import Link from "next/link";
import type { PageType } from "@prisma/client";
import { ClosedBanner } from "@/components/ClosedBanner";
import { KeyFacts } from "@/components/KeyFacts";
import {
  contentPath,
  fieldStr,
  formatDate,
  getFaqs,
  type JobFields,
} from "@/lib/jobs";
import { copy, type Lang } from "@/lib/i18n";
import { SITE_DISCLAIMER } from "@/lib/site";

type Related = {
  slug: string;
  title: string;
  pageType: PageType;
};

type Props = {
  title: string;
  status: string;
  pageType: PageType;
  department: string | null;
  officialUrl: string | null;
  verifiedAt: Date | null;
  summary: string | null;
  fields: JobFields;
  parentJob?: Related | null;
  childPages?: Related[];
  lang?: Lang;
};

function Section({ title, body }: { title: string; body: string | null }) {
  if (!body) return null;
  return (
    <section className="card-panel">
      <h2 className="mb-2 font-display text-lg font-semibold text-navy">{title}</h2>
      <div className="whitespace-pre-wrap text-sm leading-relaxed text-charcoal">
        {body}
      </div>
    </section>
  );
}

export function ContentDetail({
  title,
  status,
  pageType,
  department,
  officialUrl,
  verifiedAt,
  summary,
  fields,
  parentJob,
  childPages = [],
  lang = "en",
}: Props) {
  const t = copy[lang];
  const faqs = getFaqs(fields);
  const langQ = lang === "hi" ? "?lang=hi" : "";

  return (
    <article className="space-y-5">
      {status === "closed" && <ClosedBanner lang={lang} />}
      <header>
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-terracotta">
          {pageType.replace("_", " ")}
        </p>
        <h1 className="font-display text-2xl font-bold text-navy md:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-charcoal/70">
          {t.lastVerified}: {formatDate(verifiedAt)} · {SITE_DISCLAIMER}
        </p>
      </header>

      <KeyFacts
        fields={fields}
        department={department}
        officialUrl={officialUrl}
        lang={lang}
      />

      <Section title={t.summary} body={summary} />
      <Section
        title={t.eligibility}
        body={fieldStr(fields, "eligibility", "eligibilityText")}
      />
      <Section
        title={t.selection}
        body={fieldStr(fields, "selection", "selectionProcess")}
      />
      <Section
        title={t.howToApply}
        body={fieldStr(fields, "howToApply", "applicationProcess", "instructions")}
      />

      {faqs.length > 0 && (
        <section className="card-panel">
          <h2 className="mb-3 font-display text-lg font-semibold text-navy">
            {t.faqs}
          </h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="rounded border border-charcoal/10 p-3">
                <summary className="cursor-pointer font-medium text-navy">
                  {f.q}
                </summary>
                <p className="mt-2 text-sm text-charcoal">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {officialUrl && (
        <section className="card-panel">
          <h2 className="mb-2 font-display text-lg font-semibold text-navy">
            {t.officialLink}
          </h2>
          <a
            href={officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-sm font-medium text-terracotta underline"
          >
            {officialUrl}
          </a>
        </section>
      )}

      {(parentJob || childPages.length > 0) && (
        <section className="card-panel">
          <h2 className="mb-3 font-display text-lg font-semibold text-navy">
            {t.related}
          </h2>
          <ul className="space-y-2 text-sm">
            {parentJob && (
              <li>
                <span className="text-charcoal/60">{t.parentJob}: </span>
                <Link
                  href={`${contentPath(parentJob.pageType, parentJob.slug)}${langQ}`}
                  className="font-medium text-navy underline-offset-2 hover:underline"
                >
                  {parentJob.title}
                </Link>
              </li>
            )}
            {childPages.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`${contentPath(c.pageType, c.slug)}${langQ}`}
                  className="font-medium text-navy underline-offset-2 hover:underline"
                >
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
