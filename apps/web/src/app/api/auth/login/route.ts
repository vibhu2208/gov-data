import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createUserSessionToken,
  userSessionCookieOptions,
  verifyPassword,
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

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const token = createUserSessionToken(user.id);
  const res = NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name },
  });
  res.cookies.set(userSessionCookieOptions(token));
  return res;
}
