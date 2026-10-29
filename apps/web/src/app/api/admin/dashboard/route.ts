import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [settings, sources, draftCount, reviewCount, publishedCount, pendingReviews, recentRuns, errorRuns] =
    await Promise.all([
      prisma.scraperSettings.findUnique({ where: { id: "global" } }),
      prisma.source.findMany({ orderBy: { name: "asc" } }),
      prisma.job.count({ where: { status: "draft" } }),
      prisma.job.count({ where: { status: "review" } }),
      prisma.job.count({ where: { status: "published" } }),
      prisma.reviewTask.count({ where: { status: "pending" } }),
      prisma.crawlRun.findMany({
        orderBy: { startedAt: "desc" },
        take: 20,
        include: { source: true },
      }),
      prisma.crawlRun.count({
        where: {
          status: "failed",
          startedAt: { gte: new Date(Date.now() - 60 * 60 * 1000) },
        },
      }),
    ]);

  const sourceHealth = sources.map((s) => ({
    id: s.id,
    name: s.name,
    adapterKey: s.adapterKey,
    active: s.active,
    lastCrawlAt: s.lastCrawlAt,
    lastError: s.lastError,
    zeroItemStreak: s.zeroItemStreak,
    pausedHint: s.zeroItemStreak >= 3 || Boolean(s.lastError),
  }));

  return NextResponse.json({
    settings,
    counts: {
      draft: draftCount,
      review: reviewCount,
      published: publishedCount,
      pendingReviews,
      failedRunsLastHour: errorRuns,
    },
    sourceHealth,
    recentRuns,
  });
}
