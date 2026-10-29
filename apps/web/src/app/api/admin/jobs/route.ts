import { NextResponse } from "next/server";
import { ALL_PAGE_TYPES } from "@/lib/content/page-types";
import { prisma } from "@/lib/prisma";
import { validateJobFields } from "@/lib/admin/validation";
import { buildDedupeKey, slugify } from "@/lib/admin/jobs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const jobs = await prisma.job.findMany({
    where: status ? { status: status as never } : undefined,
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: { validationFlags: { where: { resolved: false } } },
  });
  return NextResponse.json({ jobs });
}

export async function POST(req: Request) {
  const body = await req.json();
  const title = String(body.title || "").trim();
  if (!title) return NextResponse.json({ error: "title required" }, { status: 400 });

  const department = body.department ? String(body.department) : null;
  const advtNo = body.advtNo ? String(body.advtNo) : null;
  const officialUrl = body.officialUrl ? String(body.officialUrl) : null;
  const fields = body.fields && typeof body.fields === "object" ? body.fields : {};
  const year = new Date().getFullYear();
  const dedupeKey = buildDedupeKey(department, advtNo, title, year);
  let slug = slugify(title) + "-" + year;

  const existingSlug = await prisma.job.findUnique({ where: { slug } });
  if (existingSlug) slug = `${slug}-${Date.now().toString(36)}`;

  const existing = dedupeKey
    ? await prisma.job.findFirst({ where: { dedupeKey } })
    : null;

  if (existing && body.asUpdate !== false) {
    const changelog = Array.isArray(existing.changelog) ? existing.changelog : [];
    changelog.push({
      at: new Date().toISOString(),
      reason: "manual_update",
      before: { title: existing.title, fields: existing.fields },
      after: { title, fields },
    });
    const job = await prisma.job.update({
      where: { id: existing.id },
      data: {
        title,
        department,
        advtNo,
        officialUrl,
        fields,
        changelog,
        status: "review",
      },
    });
    await prisma.validationFlag.deleteMany({ where: { jobId: job.id } });
    const flags = validateJobFields({ title, department, officialUrl, fields });
    if (flags.length) {
      await prisma.validationFlag.createMany({
        data: flags.map((f) => ({ jobId: job.id, ...f })),
      });
    }
    return NextResponse.json({ job, updated: true });
  }

  const pageType =
    body.pageType &&
    (ALL_PAGE_TYPES as readonly string[]).includes(String(body.pageType))
      ? String(body.pageType)
      : "job";

  const job = await prisma.job.create({
    data: {
      slug,
      title,
      department,
      advtNo,
      officialUrl,
      fields,
      dedupeKey,
      status: "draft",
      pageType: pageType as never,
      summary: body.summary ? String(body.summary) : null,
    },
  });

  const flags = validateJobFields({ title, department, officialUrl, fields });
  if (flags.length) {
    await prisma.validationFlag.createMany({
      data: flags.map((f) => ({ jobId: job.id, ...f })),
    });
  }

  await prisma.reviewTask.create({
    data: {
      jobId: job.id,
      title: `Review: ${title}`,
      flags: flags,
    },
  });

  return NextResponse.json({ job, created: true });
}
