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

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const existing = await prisma.userRecruitment.findFirst({
    where: { id: params.id, userId: user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const data: {
    isFollowing?: boolean;
    isBookmarked?: boolean;
    applicationStatus?: ApplicationStatus;
    applicationStatusUpdatedAt?: Date;
  } = {};

  if ((body as { isFollowing?: unknown }).isFollowing !== undefined) {
    data.isFollowing = Boolean((body as { isFollowing?: boolean }).isFollowing);
  }
  if ((body as { isBookmarked?: unknown }).isBookmarked !== undefined) {
    data.isBookmarked = Boolean((body as { isBookmarked?: boolean }).isBookmarked);
  }
  const statusRaw = (body as { applicationStatus?: string }).applicationStatus;
  if (statusRaw && APP_STATUSES.has(statusRaw)) {
    data.applicationStatus = statusRaw as ApplicationStatus;
    data.applicationStatusUpdatedAt = new Date();
  }

  const row = await prisma.userRecruitment.update({
    where: { id: existing.id },
    data,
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

export async function DELETE(
  _: Request,
  { params }: { params: { id: string } }
) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const existing = await prisma.userRecruitment.findFirst({
    where: { id: params.id, userId: user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.userRecruitment.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
