import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobList } from "@/components/JobList";
import { PageHero } from "@/components/public-ui";
import { copy } from "@/lib/i18n";
import { listDepartments, listPublicJobs, slugifyHub } from "@/lib/jobs";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 120;

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const departments = await listDepartments();
  const match = departments.find((d) => slugifyHub(d) === params.slug);
  if (!match) return { title: "Department" };
  return {
    title: `${match} jobs`,
    description: `Open and recent government jobs from ${match}.`,
    alternates: { canonical: absoluteUrl(`/department/${params.slug}`) },
  };
}

export default async function DepartmentHubPage({ params }: Props) {
  const departments = await listDepartments();
  const match = departments.find((d) => slugifyHub(d) === params.slug);
  if (!match) notFound();

  const jobs = await listPublicJobs({ department: match, take: 60 });
  const t = copy.en;

  return (
    <>
      <PageHero
        kicker={t.departmentHub}
        title={match}
        subtitle="Open jobs and recent notices linked to this department."
        meta={`${jobs.length} ${t.publishedLabel}`}
      />
      <section className="site-container py-8 md:py-10">
        <JobList jobs={jobs} lang="en" showTypeBadge />
      </section>
    </>
  );
}
