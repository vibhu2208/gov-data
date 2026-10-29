import { NextResponse } from "next/server";
import { searchRecruitments } from "@/lib/recruitment-links";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q") || "";
  const take = Math.min(Number(url.searchParams.get("take") || 20), 50);
  const recruitments = await searchRecruitments(q, take);
  return NextResponse.json({ recruitments });
}
