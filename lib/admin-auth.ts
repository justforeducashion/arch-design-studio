import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { and, count, eq, gt, gte } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { adminSessions, loginAttempts } from "@/db/schema";

const cookieName = process.env.NODE_ENV === "production" ? "__Host-ads_admin" : "ads_admin";
const sessionDurationMs = 14 * 24 * 60 * 60 * 1000;
const sessionSecret = () => process.env.ADMIN_SESSION_SECRET;
const tokenHash = (token: string) => createHmac("sha256", sessionSecret() || "").update(token).digest("hex");

export async function getAdminSession() {
  if (!db || !sessionSecret()) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (!token) return null;
  const [session] = await db.select({ id: adminSessions.id, expiresAt: adminSessions.expiresAt })
    .from(adminSessions)
    .where(and(eq(adminSessions.tokenHash, tokenHash(token)), gt(adminSessions.expiresAt, new Date())))
    .limit(1);
  return session ?? null;
}

export async function createAdminSession(adminId: string) {
  if (!db || !sessionSecret()) throw new Error("Admin session configuration is missing.");
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionDurationMs);
  await db.insert(adminSessions).values({ adminId, tokenHash: tokenHash(token), expiresAt });
  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (token && db && sessionSecret()) {
    await db.delete(adminSessions).where(eq(adminSessions.tokenHash, tokenHash(token)));
  }
  cookieStore.delete(cookieName);
}

export async function recordLoginAttempt(ip: string, succeeded: boolean) {
  if (!db || !sessionSecret()) throw new Error("Admin login configuration is missing.");
  const ipHash = createHash("sha256").update(`${sessionSecret()}:${ip}`).digest("hex");
  const since = new Date(Date.now() - 15 * 60 * 1000);
  const [recent] = await db.select({ value: count() }).from(loginAttempts)
    .where(and(eq(loginAttempts.ipHash, ipHash), eq(loginAttempts.succeeded, false), gte(loginAttempts.attemptedAt, since)));
  if (!succeeded && Number(recent?.value ?? 0) >= 8) return false;
  await db.insert(loginAttempts).values({ ipHash, succeeded });
  return true;
}

export function requireSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
