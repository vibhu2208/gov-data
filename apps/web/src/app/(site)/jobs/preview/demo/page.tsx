import type { Metadata } from "next";
import { JobDetail } from "@/components/job-detail/JobDetail";
import { getJobDetailPreview } from "@/data/job-detail-preview";
import type { Lang } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = { searchParams: { lang?: string } };

export const metadata: Metadata = {
  title: `Job details preview | ${SITE_NAME}`,
  robots: { index: false, follow: false },
};

/**
 * Development preview for the Job Details template.
 * Uses placeholder data only — not a production recruitment record.
 */
export default function JobDetailPreviewPage({ searchParams }: Props) {
  const lang = (searchParams.lang === "hi" ? "hi" : "en") as Lang;
  const view = getJobDetailPreview(lang);
  return <JobDetail view={view} lang={lang} preview />;
}
