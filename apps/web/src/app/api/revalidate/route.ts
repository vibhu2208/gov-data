import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { contentPath } from "@/lib/jobs";
import type { PageType } from "@prisma/client";

export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "REVALIDATE_SECRET not configured" },
      { status: 500 }
    );
  }

  const auth = req.headers.get("x-revalidate-secret");
  if (auth !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const slug = body.slug ? String(body.slug) : null;
  const pageType = (body.pageType || "job") as PageType;

  revalidatePath("/");
  revalidatePath("/search");
  revalidatePath("/sitemap.xml");
  revalidateTag("jobs");

  if (slug) {
    revalidatePath(contentPath(pageType, slug));
  }

  return NextResponse.json({
    revalidated: true,
    path: slug ? contentPath(pageType, slug) : "/",
    now: Date.now(),
  });
}
