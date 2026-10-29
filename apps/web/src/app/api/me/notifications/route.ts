import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contentPath } from "@/lib/jobs";
import { requireUser } from "@/lib/user-auth";

export async function GET(req: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const take = Math.min(Number(url.searchParams.get("take") || 40), 100);
  const unreadOnly = url.searchParams.get("unread") === "1";

  const notifications = await prisma.userNotification.findMany({
    where: {
      userId: user.id,
      ...(unreadOnly ? { isRead: false } : {}),
    },
    include: {
      update: {
        select: {
          id: true,
          slug: true,
          title: true,
          pageType: true,
          summary: true,
          verifiedAt: true,
          parentJobId: true,
          parentJob: {
            select: { id: true, slug: true, title: true, pageType: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take,
  });

  const unreadCount = await prisma.userNotification.count({
    where: { userId: user.id, isRead: false },
  });

  return NextResponse.json({
    unreadCount,
    notifications: notifications.map((n) => ({
      id: n.id,
      isRead: n.isRead,
      readAt: n.readAt,
      createdAt: n.createdAt,
      update: {
        ...n.update,
        href: contentPath(n.update.pageType, n.update.slug),
      },
    })),
  });
}

export async function PATCH(req: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if ((body as { markAllRead?: boolean }).markAllRead) {
    await prisma.userNotification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return NextResponse.json({ ok: true });
  }

  const ids = (body as { ids?: string[] }).ids;
  if (!Array.isArray(ids) || !ids.length) {
    return NextResponse.json({ error: "ids required" }, { status: 400 });
  }

  await prisma.userNotification.updateMany({
    where: { userId: user.id, id: { in: ids.map(String) } },
    data: { isRead: true, readAt: new Date() },
  });

  return NextResponse.json({ ok: true });
}
