import { revalidatePath } from "next/cache";
import type { PageType } from "@prisma/client";
import { contentPath } from "@/lib/jobs";

const CATEGORY_INDEX: Record<string, string> = {
  job: "/jobs",
  admit_card: "/admit-card",
  result: "/result",
  answer_key: "/answer-key",
  syllabus: "/syllabus",
  notice: "/notices",
  admissions: "/admissions",
  certificate: "/certificate",
  outsourcing: "/outsourcing-jobs",
  important_information: "/important-information",
};

export async function revalidatePublicSite(opts: {
  slug: string;
  pageType: PageType | string;
}) {
  revalidatePath("/");
  revalidatePath("/search");
  revalidatePath("/notices");
  revalidatePath("/dashboard");
  revalidatePath("/sitemap.xml");
  const index = CATEGORY_INDEX[String(opts.pageType)];
  if (index) revalidatePath(index);
  if (opts.slug) {
    revalidatePath(contentPath(opts.pageType as PageType, opts.slug));
  }
}
