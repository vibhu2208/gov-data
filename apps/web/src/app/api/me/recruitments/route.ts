import { NextResponse } from "next/server";
import type { ApplicationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-auth";

const APP_STATUSES = new Set<string>([
  "not_set",
  "interested",
  "applied",
  "not_applied",
]);

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await prisma.userRecruitment.findMany({
    where: { userId: user.id },
    include: {
      recruitment: {
        select: {
          id: true,
          slug: true,
          title: true,
          department: true,
          pageType: true,
          status: true,
          verifiedAt: true,
          summary: true,
        },
      },
    },
    orderBy: { followedAt: "desc" },
  });

  return NextResponse.json({ recruitments: rows });
}

export async function POST(req: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const recruitmentId = String(
    (body as { recruitmentId?: string }).recruitmentId || ""
  ).trim();
  if (!recruitmentId) {
    return NextResponse.json({ error: "recruitmentId required" }, { status: 400 });
  }

  const recruitment = await prisma.job.findFirst({
    where: { id: recruitmentId, pageType: "job" },
  });
  if (!recruitment) {
    return NextResponse.json({ error: "Recruitment not found" }, { status: 404 });
  }

  const isFollowing =
    (body as { isFollowing?: boolean }).isFollowing !== undefined
      ? Boolean((body as { isFollowing?: boolean }).isFollowing)
      : true;
  const isBookmarked =
    (body as { isBookmarked?: boolean }).isBookmarked !== undefined
      ? Boolean((body as { isBookmarked?: boolean }).isBookmarked)
      : undefined;
  const applicationStatusRaw = (body as { applicationStatus?: string })
    .applicationStatus;
  const applicationStatus =
    applicationStatusRaw && APP_STATUSES.has(applicationStatusRaw)
      ? (applicationStatusRaw as ApplicationStatus)
      : undefined;

  const row = await prisma.userRecruitment.upsert({
    where: {
      userId_recruitmentId: { userId: user.id, recruitmentId },
    },
    create: {
      userId: user.id,
      recruitmentId,
      isFollowing,
      isBookmarked: isBookmarked ?? false,
      applicationStatus: applicationStatus ?? "not_set",
      applicationStatusUpdatedAt: applicationStatus ? new Date() : null,
      followedAt: new Date(),
    },
    update: {
      isFollowing,
      ...(isBookmarked !== undefined ? { isBookmarked } : {}),
      ...(applicationStatus
        ? {
            applicationStatus,
            applicationStatusUpdatedAt: new Date(),
          }
        : {}),
      ...(isFollowing ? { followedAt: new Date() } : {}),
    },
    include: {
      recruitment: {
        select: {
          id: true,
          slug: true,
          title: true,
          department: true,
          pageType: true,
        },
      },
    },
  });

  return NextResponse.json({ recruitment: row });
}
