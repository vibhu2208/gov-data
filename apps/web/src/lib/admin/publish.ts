import type { PageType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { validateJobFields } from "@/lib/admin/validation";
import { revalidatePublicSite } from "@/lib/admin/revalidate";
import { inferPageTypeFromTitle } from "@/lib/jobs";
import { notifyFollowersOfUpdate } from "@/lib/user-notifications";

export async function publishJob(jobId: string) {
  const existing = await prisma.job.findUnique({ where: { id: jobId } });
  if (!existing) {
    return { ok: false as const, error: "Job not found", status: 404 };
  }

  const fields = (existing.fields as Record<string, unknown>) || {};
  const flags = validateJobFields({
    title: existing.title,
    department: existing.department,
    officialUrl: existing.officialUrl,
    fields,
  });
  const reds = flags.filter((f) => f.severity === "red");
  if (reds.length) {
    return {
      ok: false as const,
      error: "Cannot publish with red flags",
      flags: reds,
      status: 400,
    };
  }

  const pageType: PageType =
    existing.pageType && existing.pageType !== "job"
      ? existing.pageType
      : inferPageTypeFromTitle(existing.title);

  const job = await prisma.job.update({
    where: { id: jobId },
    data: {
      status: "published",
      verifiedAt: new Date(),
      pageType,
    },
  });

  await prisma.reviewTask.updateMany({
    where: {
      jobId: job.id,
      status: { in: ["pending", "in_progress"] },
    },
    data: { status: "done" },
  });

  await revalidatePublicSite({ slug: job.slug, pageType: job.pageType });

  // Fan-out in-app alerts when a non-recruitment update is published
  let notifications = { created: 0, followers: 0 };
  if (job.pageType !== "job") {
    notifications = await notifyFollowersOfUpdate(job.id);
  }

  return { ok: true as const, job, notifications };
}
