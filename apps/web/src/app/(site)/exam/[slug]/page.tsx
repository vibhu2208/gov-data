import type { Metadata } from "next";
import { JobList } from "@/components/JobList";
import { PageHero } from "@/components/public-ui";
import { copy } from "@/lib/i18n";
import { listPublicJobs } from "@/lib/jobs";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 120;

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = params.slug.replace(/-/g, " ").toUpperCase();
  return {
    title: `${name} exam hub`,
    description: `Jobs, admit cards and results related to ${name}.`,
    alternates: { canonical: absoluteUrl(`/exam/${params.slug}`) },
  };
}

export default async function ExamHubPage({ params }: Props) {
  const q = params.slug.replace(/-/g, " ");
  const jobs = await listPublicJobs({ q, take: 60 });
  const title = q.replace(/\b\w/g, (c) => c.toUpperCase());
  const t = copy.en;

  return (
    <>
      <PageHero
        kicker={t.examHub}
        title={title}
        subtitle="Related notifications, admit cards and results in one place."
        meta={`${jobs.length} ${t.publishedLabel}`}
      />
      <section className="site-container py-8 md:py-10">
        <JobList jobs={jobs} lang="en" showTypeBadge />
      </section>
    </>
  );
}
