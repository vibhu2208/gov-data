import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const notices = await prisma.notice.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { source: true, job: true },
  });
  return NextResponse.json({ notices });
}
