import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const COOKIE = "admin_session";

async function hmacHex(secret: string, value: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function verify(token: string, secret: string): Promise<boolean> {
  const i = token.lastIndexOf(".");
  if (i < 0) return false;
  const value = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = await hmacHex(secret, value);
  if (sig.length !== expected.length) return false;
  let ok = 0;
  for (let n = 0; n < sig.length; n++) ok |= sig.charCodeAt(n) ^ expected.charCodeAt(n);
  return ok === 0;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi = pathname.startsWith("/api/admin/");
  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  if (
    pathname === "/admin/login" ||
    pathname.startsWith("/api/admin/auth/login")
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get(COOKIE)?.value;
  const secret = process.env.SESSION_SECRET || "dev-secret";
  if (!token || !(await verify(token, secret))) {
    if (isAdminApi) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
