import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { PageType } from "@prisma/client";
import { CategoryContentDetail } from "@/components/content-detail/CategoryContentDetail";
import { JobDetail } from "@/components/job-detail/JobDetail";
import { JsonLd } from "@/components/JsonLd";
import { FollowRecruitmentButton } from "@/components/FollowRecruitmentButton";
import { normalizeContentDetail } from "@/lib/content/normalize";
import { isContentPageType, PAGE_TYPE_LABEL } from "@/lib/content/page-types";
import { normalizeJobDetail } from "@/lib/job-detail";
import {
  contentPath,
  formatDate,
  getFaqs,
  getPublicJobBySlug,
  type JobFields,
} from "@/lib/jobs";
import {
  getRelatedForUpdate,
  getRelatedUpdatesForRecruitment,
} from "@/lib/recruitment-links";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import type { Lang } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/user-auth";
import { prisma } from "@/lib/prisma";

export async function generateDetailMetadata(
  slug: string,
  expectedType?: PageType
): Promise<Metadata> {
  const job = await getPublicJobBySlug(slug);
  if (!job || (expectedType && job.pageType !== expectedType)) {
    return { title: "Not found" };
  }
  const fields = (job.fields as JobFields) || {};
  const seoTitle =
    typeof fields.seoTitle === "string" ? fields.seoTitle : null;
  const seoDescription =
    typeof fields.seoDescription === "string" ? fields.seoDescription : null;
  const desc =
    seoDescription?.slice(0, 155) ||
    job.summary?.slice(0, 155) ||
    `${job.title} — official updates on ${SITE_NAME}.`;
  const path = contentPath(job.pageType, job.slug);
  return {
    title: (seoTitle || job.title).slice(0, 55),
    description: desc,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: {
      title: seoTitle || job.title,
      description: desc,
      url: absoluteUrl(path),
    },
  };
}

export async function DetailPage({
  slug,
  expectedType,
  lang = "en",
}: {
  slug: string;
  expectedType?: PageType;
  lang?: Lang;
}) {
  const job = await getPublicJobBySlug(slug);
  if (!job || (expectedType && job.pageType !== expectedType)) notFound();

  const fields = (job.fields as JobFields) || {};
  const faqs = getFaqs(fields);
  const path = contentPath(job.pageType, job.slug);
  const user = await getCurrentUser();

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      {
        "@type": "ListItem",
        position: 2,
        name: job.title,
        item: absoluteUrl(path),
      },
    ],
  };

  const faqLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  if (job.pageType === "job") {
    const related = await getRelatedUpdatesForRecruitment(job.id);
    const childPages = related.map((c) => ({
      slug: c.slug,
      title: c.title,
      pageType: c.pageType,
    }));

    let followState: {
      isFollowing: boolean;
      isBookmarked: boolean;
      applicationStatus: string;
      rowId: string | null;
    } | null = null;

    if (user) {
      const row = await prisma.userRecruitment.findUnique({
        where: {
          userId_recruitmentId: {
            userId: user.id,
            recruitmentId: job.id,
          },
        },
      });
      followState = row
        ? {
            isFollowing: row.isFollowing,
            isBookmarked: row.isBookmarked,
            applicationStatus: row.applicationStatus,
            rowId: row.id,
          }
        : {
            isFollowing: false,
            isBookmarked: false,
            applicationStatus: "not_set",
            rowId: null,
          };
    }

    const view = normalizeJobDetail({
      title: job.title,
      department: job.department,
      advtNo: job.advtNo,
      status: job.status,
      officialUrl: job.officialUrl,
      verifiedAt: job.verifiedAt,
      summary: job.summary,
      fields,
      changelog: job.changelog,
      parentJob: job.parentJob
        ? {
            slug: job.parentJob.slug,
            title: job.parentJob.title,
            pageType: job.parentJob.pageType,
          }
        : null,
      childPages,
      lang,
    });

    return (
      <>
        <JsonLd data={breadcrumb} />
        {faqLd && <JsonLd data={faqLd} />}
        <FollowRecruitmentButton
          recruitmentId={job.id}
          initial={followState}
          loggedIn={Boolean(user)}
          lang={lang}
        />
        <JobDetail view={view} lang={lang} />
      </>
    );
  }

  if (isContentPageType(job.pageType)) {
    const { recruitments, siblingUpdates } = await getRelatedForUpdate(job.id);
    const relatedItems = [
      ...recruitments.map((r) => ({
        title: r.title,
        href: lang === "hi" ? `${r.href}?lang=hi` : r.href,
        pageType: r.pageType,
        summary: r.summary,
        date: formatDate(r.verifiedAt || r.updatedAt),
      })),
      ...siblingUpdates.map((u) => ({
        title: u.title,
        href: lang === "hi" ? `${u.href}?lang=hi` : u.href,
        pageType: u.pageType,
        summary: u.summary,
        date: formatDate(u.verifiedAt || u.updatedAt),
      })),
    ];

    const detail = normalizeContentDetail({
      id: job.id,
      slug: job.slug,
      title: job.title,
      pageType: job.pageType,
      department: job.department,
      advtNo: job.advtNo,
      status: job.status,
      officialUrl: job.officialUrl,
      verifiedAt: job.verifiedAt,
      summary: job.summary,
      fields,
      updatedAt: job.updatedAt,
      createdAt: job.createdAt,
      lang,
    });

    if (!detail) notFound();

    return (
      <>
        <JsonLd data={breadcrumb} />
        {faqLd && <JsonLd data={faqLd} />}
        <CategoryContentDetail
          detail={detail}
          lang={lang}
          relatedItems={relatedItems}
          relatedHeading={
            lang === "hi"
              ? "संबंधित भर्ती और अपडेट"
              : `Related ${PAGE_TYPE_LABEL.job[lang]} and updates`
          }
        />
      </>
    );
  }

  notFound();
}
