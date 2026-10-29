import type { Metadata } from "next";
import { JobList } from "@/components/JobList";
import { PageHero } from "@/components/public-ui";
import { copy } from "@/lib/i18n";
import { listPublicJobs } from "@/lib/jobs";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 120;

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = params.slug.replace(/-/g, " ");
  const jobs = await listPublicJobs({ qualification: name, take: 5 });
  const indexable = jobs.length >= 5;
  return {
    title: `${name} government jobs`,
    description: `Government jobs for ${name} qualification.`,
    alternates: { canonical: absoluteUrl(`/qualification/${params.slug}`) },
    robots: indexable ? { index: true } : { index: false, follow: true },
  };
}

export default async function QualificationHubPage({ params }: Props) {
  const name = params.slug.replace(/-/g, " ");
  const title = name.replace(/\b\w/g, (c) => c.toUpperCase());
  const jobs = await listPublicJobs({ qualification: name, take: 60 });
  const t = copy.en;

  return (
    <>
      <PageHero
        kicker={t.qualification}
        title={`${title} jobs`}
        subtitle="Verified openings matched to this qualification."
        meta={`${jobs.length} ${t.publishedLabel}`}
      />
      <section className="site-container py-8 md:py-10">
        <JobList jobs={jobs} lang="en" showTypeBadge />
      </section>
    </>
  );
}
