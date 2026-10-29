import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";

const COOKIE = "admin_session";

function sign(value: string): string {
  const secret = process.env.SESSION_SECRET || "dev-secret";
  const sig = createHmac("sha256", secret).update(value).digest("hex");
  return `${value}.${sig}`;
}

function verify(token: string): boolean {
  const secret = process.env.SESSION_SECRET || "dev-secret";
  const i = token.lastIndexOf(".");
  if (i < 0) return false;
  const value = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = createHmac("sha256", secret).update(value).digest("hex");
  try {
    return timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function createSessionToken(): string {
  return sign(`ok:${Date.now()}`);
}

export async function isAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return false;
  return verify(token);
}

export function sessionCookieName() {
  return COOKIE;
}

export function checkPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || "admin123";
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    // pad compare to reduce trivial timing signal
    const max = Math.max(a.length, b.length);
    const aa = Buffer.alloc(max);
    const bb = Buffer.alloc(max);
    a.copy(aa);
    b.copy(bb);
    try {
      timingSafeEqual(aa, bb);
    } catch {
      /* ignore */
    }
    return false;
  }
  try {
    return timingSafeEqual(a, b);
  } catch {
    return password === expected;
  }
}
