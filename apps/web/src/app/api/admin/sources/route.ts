import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const sources = await prisma.source.findMany({ orderBy: [{ tier: "asc" }, { name: "asc" }] });
  return NextResponse.json({ sources });
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const data: Record<string, unknown> = {};
  if (typeof body.active === "boolean") data.active = body.active;
  if (typeof body.frequencyCron === "string") data.frequencyCron = body.frequencyCron;
  if (typeof body.listUrl === "string") data.listUrl = body.listUrl;
  if (typeof body.tier === "string") data.tier = body.tier;
  if (typeof body.robotsNotes === "string") data.robotsNotes = body.robotsNotes;

  const source = await prisma.source.update({ where: { id }, data });
  return NextResponse.json({ source });
}
