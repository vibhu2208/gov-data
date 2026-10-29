import type { MetadataRoute } from "next";
import { contentPath, listPublicJobs } from "@/lib/jobs";
import { getSiteUrl } from "@/lib/site";
import { trustPages } from "@/lib/trust";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const jobs = await listPublicJobs({ take: 5000 });
  const departments = await prisma.job.findMany({
    where: {
      status: { in: ["published", "closed"] },
      department: { not: null },
    },
    select: { department: true, updatedAt: true },
    distinct: ["department"],
    take: 200,
  });

  const staticEntries: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: "hourly", priority: 1 },
    {
      url: `${base}/notices`,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 0.75,
    },
    ...trustPages.map((p) => ({
      url: `${base}/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];

  const jobEntries: MetadataRoute.Sitemap = jobs.map((job) => ({
    url: `${base}${contentPath(job.pageType, job.slug)}`,
    lastModified: job.verifiedAt || job.updatedAt,
    changeFrequency: "daily",
    priority: job.pageType === "job" ? 0.8 : 0.7,
  }));

  const deptEntries: MetadataRoute.Sitemap = departments
    .filter((d) => d.department)
    .map((d) => ({
      url: `${base}/department/${d.department!
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}`,
      lastModified: d.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.6,
    }));

  return [...staticEntries, ...jobEntries, ...deptEntries];
}
