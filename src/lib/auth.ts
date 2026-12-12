import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb, type AppDatabase } from "@/db";
import * as schema from "@/db/schema";

const SESSION_COOKIE_NAME = "mindscope_session";
const ANON_COOKIE_NAME = "mindscope_anon";
const SESSION_TTL_SEC = 60 * 60 * 24 * 30;
const ANON_TTL_SEC = 60 * 60 * 24 * 365;

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: "user" | "admin";
  privacySettings: {
    allowAnonymizedStats: boolean;
    retentionMode: "standard" | "minimal";
  };
  createdAt: Date;
}

export interface ActorIdentity {
  user: AuthUser | null;
  anonId: string | null;
}

function getSecret(): string {
  return (
    process.env.AUTH_SECRET?.trim() ||
    process.env.NEXTAUTH_SECRET?.trim() ||
    "mindscope-dev-fallback-secret-replace-in-prod"
  );
}

function signData(dataB64: string): string {
  return createHmac("sha256", getSecret()).update(dataB64).digest("base64url");
}

export function createSignedPayload(payload: object): string {
  const dataB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signData(dataB64);
  return `${dataB64}.${sig}`;
}

export function verifySignedPayload<T>(token: string | undefined): T | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [dataB64, sig] = parts;
  if (!dataB64 || !sig) return null;

  const expectedSig = signData(dataB64);
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const json = Buffer.from(dataB64, "base64url").toString("utf8");
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export async function setUserSessionCookie(userId: string): Promise<void> {
  const store = await cookies();
  const token = createSignedPayload({
    uid: userId,
    exp: Date.now() + SESSION_TTL_SEC * 1000,
  });
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SEC,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearUserSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySignedPayload<{ uid: string; exp: number }>(token);
  if (!payload?.uid || !payload.exp || payload.exp < Date.now()) {
    return null;
  }

  const db = await getDb();
  const rows = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      displayName: schema.users.displayName,
      role: schema.users.role,
      privacySettings: schema.users.privacySettings,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .where(eq(schema.users.id, payload.uid));

  const row = rows[0];
  if (!row) return null;

  return {
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    role: row.role === "admin" ? "admin" : "user",
    privacySettings: row.privacySettings,
    createdAt: row.createdAt,
  };
}

export async function getAnonId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(ANON_COOKIE_NAME)?.value;
  const payload = verifySignedPayload<{ aid: string }>(token);
  return payload?.aid || null;
}

export async function ensureAnonId(): Promise<string> {
  const existing = await getAnonId();
  if (existing) return existing;

  const anonId = `anon_${randomUUID()}`;
  const token = createSignedPayload({ aid: anonId });
  const store = await cookies();
  store.set(ANON_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ANON_TTL_SEC,
    secure: process.env.NODE_ENV === "production",
  });
  return anonId;
}

export async function getActorIdentity(): Promise<ActorIdentity> {
  const [user, anonId] = await Promise.all([getCurrentUser(), getAnonId()]);
  return { user, anonId };
}

export function canAccessRecord(
  record: { userId: string | null; anonId: string | null },
  actor: ActorIdentity
): boolean {
  if (actor.user && record.userId && record.userId === actor.user.id) {
    return true;
  }
  if (actor.anonId && record.anonId && record.anonId === actor.anonId) {
    return true;
  }
  return false;
}

export async function requireAdmin(): Promise<AuthUser | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;
  return user;
}

export async function bindAnonRecordsToUser(
  db: AppDatabase,
  anonId: string | null,
  userId: string
): Promise<void> {
  if (!anonId) return;

  await db
    .update(schema.testSessions)
    .set({ userId })
    .where(eq(schema.testSessions.anonId, anonId));

  await db
    .update(schema.testResults)
    .set({ userId })
    .where(eq(schema.testResults.anonId, anonId));

  await db
    .update(schema.consentRecords)
    .set({ userId })
    .where(eq(schema.consentRecords.anonId, anonId));

  await db
    .update(schema.userFavorites)
    .set({ userId })
    .where(eq(schema.userFavorites.anonId, anonId));

  await db
    .update(schema.userFeedbacks)
    .set({ userId })
    .where(eq(schema.userFeedbacks.anonId, anonId));
}
