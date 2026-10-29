import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { publishJob } from "@/lib/admin/publish";

export async function GET() {
  const tasks = await prisma.reviewTask.findMany({
    where: { status: { in: ["pending", "in_progress"] } },
    orderBy: { createdAt: "asc" },
    include: {
      job: {
        include: {
          validationFlags: { where: { resolved: false } },
          notices: true,
        },
      },
      notice: true,
    },
    take: 100,
  });
  return NextResponse.json({ tasks });
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const task = await prisma.reviewTask.findUnique({ where: { id } });
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Approve = publish linked job to the public site
  if (body.action === "approve" || body.publish === true) {
    if (!task.jobId) {
      const done = await prisma.reviewTask.update({
        where: { id },
        data: { status: "done", notes: body.notes },
      });
      return NextResponse.json({ task: done, published: false });
    }
    const result = await publishJob(task.jobId);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, flags: result.flags },
        { status: result.status }
      );
    }
    return NextResponse.json({ task: { ...task, status: "done" }, job: result.job, published: true });
  }

  const data: Record<string, unknown> = {};
  if (body.status) data.status = body.status;
  if (body.notes !== undefined) data.notes = body.notes;
  const updated = await prisma.reviewTask.update({ where: { id }, data });
  return NextResponse.json({ task: updated });
}
