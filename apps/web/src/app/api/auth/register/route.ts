import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createUserSessionToken,
  hashPassword,
  userSessionCookieOptions,
} from "@/lib/user-auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const email = String((body as { email?: string }).email || "")
    .trim()
    .toLowerCase();
  const password = String((body as { password?: string }).password || "");
  const name = String((body as { name?: string }).name || "").trim() || null;

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email required" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters" },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  const user = await prisma.user.create({
    data: {
      email,
      name,
      passwordHash: hashPassword(password),
    },
    select: { id: true, email: true, name: true },
  });

  const token = createUserSessionToken(user.id);
  const res = NextResponse.json({ user });
  res.cookies.set(userSessionCookieOptions(token));
  return res;
}
