"use client";

import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import type { CategoryDetail } from "@/lib/content/types";
import { buildShellView } from "@/lib/content/normalize";
import { Breadcrumbs } from "./Breadcrumbs";
import { ContentPageHeader } from "./ContentPageHeader";
import { DocumentDownloadList } from "./DocumentDownloadList";
import { FaqSection } from "./FaqSection";
import { ImportantDates } from "./ImportantDates";
import { MetadataPanel } from "./MetadataPanel";
import { OfficialSourceBlock } from "./OfficialSourceBlock";
import { RelatedInfoPlaceholder } from "./RelatedInfoPlaceholder";
import { ResponsiveActionArea } from "./ResponsiveActionArea";
import { useRelatedContent } from "./RelatedContentContext";
import "@/styles/job-detail.css";
import "@/styles/content-detail.css";

type Props = {
  detail: CategoryDetail;
  lang?: Lang;
  children: ReactNode;
  sidebar?: ReactNode;
  extraDates?: Array<{ label: string; value: string | null; highlight?: boolean }>;
  relatedItems?: Array<{
    title: string;
    href?: string | null;
    note?: string | null;
    pageType?: string | null;
    summary?: string | null;
    date?: string | null;
  }>;
};

export function ContentDetailShell({
  detail,
  lang = "en",
  children,
  sidebar,
  extraDates = [],
  relatedItems,
}: Props) {
  const fromContext = useRelatedContent();
  const mergedRelated = relatedItems?.length
    ? relatedItems
    : fromContext.items;
  const shell = buildShellView(detail, lang, mergedRelated);
  const homeHref = lang === "hi" ? "/?lang=hi" : "/";
  const dates = [...shell.dates, ...extraDates.filter((d) => d.value)];
  const hasAction = Boolean(shell.primaryAction?.href);

  return (
    <div className={`jd${hasAction ? " has-cd-action" : ""}`}>
      <div className="jd-shell">
        <Breadcrumbs
          items={[
            { label: lang === "hi" ? "होम" : "Home", href: homeHref },
            {
              label: shell.categoryLabel,
              href: shell.breadcrumbParent.href,
            },
            { label: detail.title },
          ]}
        />

        {detail.preview ? (
          <p className="jd-closed-banner" role="status">
            <strong>
              {lang === "hi"
                ? "डेव प्रीव्यू — केवल नमूना डेटा।"
                : "Development preview — sample data only."}
            </strong>{" "}
            {lang === "hi"
              ? "यह आधिकारिक सरकारी रिकॉर्ड नहीं है।"
              : "Not an official government record."}
          </p>
        ) : null}

        {detail.status === "closed" || detail.status === "cancelled" ? (
          <div className="jd-closed-banner" role="status">
            <strong>{lang === "hi" ? "बंद / रद्द." : "Closed / cancelled."}</strong>{" "}
            {lang === "hi"
              ? "आधिकारिक स्रोत पर नवीनतम स्थिति जाँचें।"
              : "Verify the latest status on the official source."}
          </div>
        ) : null}

        <ContentPageHeader
          categoryLabel={shell.categoryLabel}
          title={detail.title}
          issuingAuthority={detail.issuingAuthority}
          status={detail.status}
          publicationDate={detail.publicationDate}
          lastUpdatedAt={detail.lastUpdatedAt}
          referenceNumber={detail.referenceNumber}
          lang={lang}
        />

        <div className="jd-layout">
          <div className="jd-main">
            {detail.summary ? (
              <section className="jd-panel" aria-label="Summary">
                <p className="jd-summary">{detail.summary}</p>
              </section>
            ) : null}

            {children}

            <DocumentDownloadList
              id="official-documents"
              title={
                lang === "hi"
                  ? "आधिकारिक दस्तावेज़ और लिंक"
                  : "Official documents and links"
              }
              documents={detail.officialDocuments}
            />

            <FaqSection
              title={
                lang === "hi"
                  ? "अक्सर पूछे जाने वाले प्रश्न"
                  : "Frequently asked questions"
              }
              faqs={detail.faqs}
            />

            <RelatedInfoPlaceholder
              title={
                fromContext.heading ||
                (lang === "hi"
                  ? "संबंधित भर्ती और अपडेट"
                  : "Related recruitment and updates")
              }
              items={shell.relatedItems}
              lang={lang}
            />

            <OfficialSourceBlock
              title={
                lang === "hi"
                  ? "आधिकारिक स्रोत और अस्वीकरण"
                  : "Official source and disclaimer"
              }
              officialSourceUrl={detail.officialSourceUrl}
              verifiedAt={detail.verifiedAt}
              lang={lang}
            />
          </div>

          <aside
            className="jd-sidebar"
            aria-label={lang === "hi" ? "मेटाडेटा" : "Page metadata"}
          >
            <ImportantDates
              title={lang === "hi" ? "महत्वपूर्ण तिथियाँ" : "Important dates"}
              dates={dates}
              eventLabel={lang === "hi" ? "घटना" : "Event"}
              dateLabel={lang === "hi" ? "तिथि" : "Date"}
            />
            <MetadataPanel
              title={lang === "hi" ? "त्वरित तथ्य" : "Quick facts"}
              facts={shell.metadataFacts}
            />
            {sidebar}
            {shell.primaryAction ? (
              <div className="jd-panel">
                <h2 className="jd-panel__title">
                  {lang === "hi" ? "प्राथमिक कार्रवाई" : "Primary action"}
                </h2>
                <div className="jd-links">
                  <a
                    href={shell.primaryAction.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="jd-btn jd-btn--primary"
                  >
                    <span>{shell.primaryAction.label}</span>
                    <span className="jd-btn__ext" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </div>

      <ResponsiveActionArea action={shell.primaryAction} />
    </div>
  );
}
