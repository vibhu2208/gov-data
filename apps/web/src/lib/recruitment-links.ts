import type { PageType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { contentPath } from "@/lib/jobs";

const PUBLIC_STATUSES = ["published", "closed"] as const;

export type RelatedContentItem = {
  id: string;
  slug: string;
  title: string;
  pageType: PageType;
  summary: string | null;
  verifiedAt: Date | null;
  updatedAt: Date;
  href: string;
};

/**
 * Resolve all recruitment IDs linked to an update:
 * parentJobId + JobRecruitmentLink rows.
 */
export async function getLinkedRecruitmentIds(updateId: string): Promise<string[]> {
  const job = await prisma.job.findUnique({
    where: { id: updateId },
    select: {
      parentJobId: true,
      linkedRecruitments: { select: { recruitmentId: true } },
    },
  });
  if (!job) return [];
  const ids = new Set<string>();
  if (job.parentJobId) ids.add(job.parentJobId);
  for (const link of job.linkedRecruitments) ids.add(link.recruitmentId);
  return Array.from(ids);
}

/**
 * Related items for a recruitment detail page (children + M2M updates).
 */
export async function getRelatedUpdatesForRecruitment(
  recruitmentId: string
): Promise<RelatedContentItem[]> {
  const [children, links] = await Promise.all([
    prisma.job.findMany({
      where: {
        parentJobId: recruitmentId,
        status: { in: [...PUBLIC_STATUSES] },
      },
      orderBy: [{ verifiedAt: "desc" }, { updatedAt: "desc" }],
    }),
    prisma.jobRecruitmentLink.findMany({
      where: { recruitmentId },
      include: {
        update: true,
      },
    }),
  ]);

  const byId = new Map<string, RelatedContentItem>();

  for (const c of children) {
    byId.set(c.id, {
      id: c.id,
      slug: c.slug,
      title: c.title,
      pageType: c.pageType,
      summary: c.summary,
      verifiedAt: c.verifiedAt,
      updatedAt: c.updatedAt,
      href: contentPath(c.pageType, c.slug),
    });
  }

  for (const link of links) {
    const u = link.update;
    if (!PUBLIC_STATUSES.includes(u.status as (typeof PUBLIC_STATUSES)[number])) {
      continue;
    }
    if (u.id === recruitmentId) continue;
    byId.set(u.id, {
      id: u.id,
      slug: u.slug,
      title: u.title,
      pageType: u.pageType,
      summary: u.summary,
      verifiedAt: u.verifiedAt,
      updatedAt: u.updatedAt,
      href: contentPath(u.pageType, u.slug),
    });
  }

  return Array.from(byId.values()).sort((a, b) => {
    const aTime = (a.verifiedAt || a.updatedAt).getTime();
    const bTime = (b.verifiedAt || b.updatedAt).getTime();
    return bTime - aTime;
  });
}

/**
 * Related recruitments + sibling updates for an update detail page.
 */
export async function getRelatedForUpdate(updateId: string): Promise<{
  recruitments: RelatedContentItem[];
  siblingUpdates: RelatedContentItem[];
}> {
  const recruitmentIds = await getLinkedRecruitmentIds(updateId);
  if (!recruitmentIds.length) {
    return { recruitments: [], siblingUpdates: [] };
  }

  const recruitments = await prisma.job.findMany({
    where: {
      id: { in: recruitmentIds },
      status: { in: [...PUBLIC_STATUSES] },
    },
  });

  const siblingMaps = await Promise.all(
    recruitmentIds.map((id) => getRelatedUpdatesForRecruitment(id))
  );
  const siblings = new Map<string, RelatedContentItem>();
  for (const list of siblingMaps) {
    for (const item of list) {
      if (item.id === updateId) continue;
      siblings.set(item.id, item);
    }
  }

  return {
    recruitments: recruitments.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      pageType: r.pageType,
      summary: r.summary,
      verifiedAt: r.verifiedAt,
      updatedAt: r.updatedAt,
      href: contentPath(r.pageType, r.slug),
    })),
    siblingUpdates: Array.from(siblings.values()).sort((a, b) => {
      const aTime = (a.verifiedAt || a.updatedAt).getTime();
      const bTime = (b.verifiedAt || b.updatedAt).getTime();
      return bTime - aTime;
    }),
  };
}

/**
 * Sync parentJobId + JobRecruitmentLink for an update.
 * Sets primary parentJobId to the first recruitment; stores all in M2M.
 */
export async function setUpdateRecruitmentLinks(
  updateId: string,
  recruitmentIds: string[]
) {
  const unique = Array.from(new Set(recruitmentIds.filter(Boolean)));
  const primary = unique[0] || null;

  await prisma.job.update({
    where: { id: updateId },
    data: { parentJobId: primary },
  });
  await prisma.jobRecruitmentLink.deleteMany({ where: { updateId } });
  if (unique.length) {
    await prisma.jobRecruitmentLink.createMany({
      data: unique.map((recruitmentId) => ({
        updateId,
        recruitmentId,
      })),
      skipDuplicates: true,
    });
  }
}

/**
 * Search published recruitments for admin parent linking.
 */
export async function searchRecruitments(q: string, take = 20) {
  const query = q.trim();
  return prisma.job.findMany({
    where: {
      pageType: "job",
      ...(query
        ? {
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { department: { contains: query, mode: "insensitive" } },
              { advtNo: { contains: query, mode: "insensitive" } },
              { slug: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    select: {
      id: true,
      slug: true,
      title: true,
      department: true,
      advtNo: true,
      status: true,
      pageType: true,
    },
    orderBy: { updatedAt: "desc" },
    take,
  });
}
