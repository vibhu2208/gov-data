import { NextResponse } from "next/server";
import { ALL_PAGE_TYPES } from "@/lib/content/page-types";
import { prisma } from "@/lib/prisma";
import { validateJobFields } from "@/lib/admin/validation";
import { revalidatePublicSite } from "@/lib/admin/revalidate";
import { publishJob } from "@/lib/admin/publish";
import { setUpdateRecruitmentLinks } from "@/lib/recruitment-links";

const PAGE_TYPES = new Set<string>(ALL_PAGE_TYPES);

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const job = await prisma.job.findUnique({
    where: { id: params.id },
    include: {
      notices: true,
      validationFlags: true,
      reviewTasks: true,
      children: true,
      parentJob: true,
      linkedRecruitments: {
        include: {
          recruitment: {
            select: {
              id: true,
              slug: true,
              title: true,
              department: true,
              advtNo: true,
              status: true,
            },
          },
        },
      },
    },
  });
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ job });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json();
  const existing = await prisma.job.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Save field edits first when publishing, then use shared publish helper
  const data: Record<string, unknown> = {};
  if (body.title !== undefined) data.title = String(body.title);
  if (body.department !== undefined) data.department = body.department ? String(body.department) : null;
  if (body.advtNo !== undefined) data.advtNo = body.advtNo ? String(body.advtNo) : null;
  if (body.officialUrl !== undefined) data.officialUrl = body.officialUrl ? String(body.officialUrl) : null;
  if (body.summary !== undefined) data.summary = body.summary ? String(body.summary) : null;
  if (body.fields !== undefined) data.fields = body.fields;
  if (body.parentJobId !== undefined) data.parentJobId = body.parentJobId || null;
  if (body.pageType !== undefined && PAGE_TYPES.has(String(body.pageType))) {
    data.pageType = String(body.pageType);
  }

  if (Object.keys(data).length) {
    await prisma.job.update({ where: { id: params.id }, data });
  }

  // Many-to-many / primary parent recruitment links for updates
  if (Array.isArray(body.recruitmentIds)) {
    const ids = (body.recruitmentIds as unknown[])
      .map((x) => String(x || "").trim())
      .filter(Boolean);
    await setUpdateRecruitmentLinks(params.id, ids);
  } else if (body.parentJobId !== undefined) {
    const primary = body.parentJobId ? String(body.parentJobId) : "";
    await setUpdateRecruitmentLinks(params.id, primary ? [primary] : []);
  }

  if (body.fields !== undefined || body.officialUrl !== undefined || body.title !== undefined) {
    const current = await prisma.job.findUnique({ where: { id: params.id } });
    if (current) {
      await prisma.validationFlag.deleteMany({ where: { jobId: current.id } });
      const flags = validateJobFields({
        title: current.title,
        department: current.department,
        officialUrl: current.officialUrl,
        fields: (current.fields as Record<string, unknown>) || {},
      });
      if (flags.length) {
        await prisma.validationFlag.createMany({
          data: flags.map((f) => ({ jobId: current.id, ...f })),
        });
      }
    }
  }

  if (body.status === "published") {
    const result = await publishJob(params.id);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, flags: result.flags },
        { status: result.status }
      );
    }
    return NextResponse.json({ job: result.job });
  }

  if (body.status !== undefined) {
    const job = await prisma.job.update({
      where: { id: params.id },
      data: { status: String(body.status) as never },
    });
    if (job.status === "closed") {
      await revalidatePublicSite({ slug: job.slug, pageType: job.pageType });
    }
    return NextResponse.json({ job });
  }

  const job = await prisma.job.findUnique({ where: { id: params.id } });
  return NextResponse.json({ job });
}
