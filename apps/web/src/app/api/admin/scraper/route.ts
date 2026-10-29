import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { enqueueCrawl, publishControl } from "@/lib/admin/redis";

export async function GET() {
  const settings = await prisma.scraperSettings.findUnique({ where: { id: "global" } });
  const sources = await prisma.source.findMany({ orderBy: [{ tier: "asc" }, { name: "asc" }] });
  return NextResponse.json({ settings, sources });
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const data: Record<string, unknown> = {};
  if (typeof body.enabled === "boolean") data.enabled = body.enabled;
  if (typeof body.defaultCron === "string") data.defaultCron = body.defaultCron;
  if (typeof body.rateLimitSeconds === "number") data.rateLimitSeconds = body.rateLimitSeconds;
  if (typeof body.shadowMode === "boolean") data.shadowMode = body.shadowMode;
  if (typeof body.evidenceRecheckCron === "string") data.evidenceRecheckCron = body.evidenceRecheckCron;

  const settings = await prisma.scraperSettings.upsert({
    where: { id: "global" },
    update: data,
    create: {
      id: "global",
      enabled: Boolean(body.enabled ?? false),
      defaultCron: String(body.defaultCron ?? "*/15 * * * *"),
      rateLimitSeconds: Number(body.rateLimitSeconds ?? 4),
      shadowMode: Boolean(body.shadowMode ?? true),
      evidenceRecheckCron: String(body.evidenceRecheckCron ?? "0 6 * * *"),
    },
  });

  try {
    if (typeof body.enabled === "boolean") {
      await publishControl(body.enabled ? "start" : "stop");
    } else {
      await publishControl("reload");
    }
  } catch {
    // Redis optional for settings persistence
  }

  return NextResponse.json({ settings });
}

export async function POST(req: Request) {
  const body = await req.json();
  const action = body.action as string;

  if (action === "run_now") {
    const adapterKey = String(body.adapterKey || "ssc");
    const source = await prisma.source.findUnique({ where: { adapterKey } });
    if (!source) return NextResponse.json({ error: "Source not found" }, { status: 404 });
    try {
      await enqueueCrawl(adapterKey, "admin_run_now");
    } catch (e) {
      return NextResponse.json({ error: `Redis unavailable: ${String(e)}` }, { status: 503 });
    }
    return NextResponse.json({ ok: true, queued: adapterKey });
  }

  if (action === "run_all_active") {
    const sources = await prisma.source.findMany({ where: { active: true } });
    for (const s of sources) {
      try {
        await enqueueCrawl(s.adapterKey, "admin_run_all");
      } catch (e) {
        return NextResponse.json({ error: `Redis unavailable: ${String(e)}` }, { status: 503 });
      }
    }
    return NextResponse.json({ ok: true, queued: sources.map((s) => s.adapterKey) });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
