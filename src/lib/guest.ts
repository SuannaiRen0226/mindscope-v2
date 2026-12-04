// MindScope V2.0 — anonymous guest sessions (Stage 3).
// Visitors never log in (Stage 4). Identity is an HTTP-only signed cookie
// (`ms_guest`) holding a GuestSession id + HMAC-SHA256 signature, so a
// client cannot forge another guest's id. The cookie and the DB row both
// expire 24 h after the last activity; expired guests (and their
// unfinished sessions + answers) are deleted opportunistically whenever
// a new guest is created.
import { createHash, createHmac, timingSafeEqual } from "crypto";
import * as crypto from "crypto";
import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { db } from "./db";

export const GUEST_COOKIE = "ms_guest";
export const GUEST_TTL_MS = 24 * 60 * 60 * 1000;

function signingKey(): string {
  const key = process.env.GUEST_TOKEN_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!key) {
    throw new Error(
      "访客会话签名密钥缺失：请在 .env 中设置 GUEST_TOKEN_SECRET（或沿用 NEXTAUTH_SECRET）。",
    );
  }
  return key;
}

function sign(guestId: string): string {
  return createHmac("sha256", signingKey()).update(guestId).digest("hex");
}

export function makeGuestToken(guestId: string): string {
  return `${guestId}.${sign(guestId)}`;
}

/** Verify a raw cookie value; returns the guest id or null. */
export function verifyGuestToken(value: string | undefined | null): string | null {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot <= 0) return null;
  const guestId = value.slice(0, dot);
  const sig = value.slice(dot + 1);
  const expected = sign(guestId);
  if (sig.length !== expected.length) return null;
  try {
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  } catch {
    return null;
  }
  return guestId;
}

export interface GuestIdentity {
  id: string;
  /** True when this call created a fresh guest (caller must set the cookie). */
  created: boolean;
}

/** Delete guests whose 24 h inactivity window has passed, together with
 *  their unfinished sessions (answers cascade). Submitted sessions keep
 *  their results; the guest link is set to null by the schema. */
export async function cleanupExpiredGuests(): Promise<number> {
  const now = new Date();
  const expired = await db.guestSession.findMany({
    where: { expiresAt: { lt: now } },
    select: { id: true },
  });
  if (expired.length === 0) return 0;
  const ids = expired.map((g) => g.id);
  await db.assessmentSession.deleteMany({
    where: { guestSessionId: { in: ids }, status: "IN_PROGRESS" },
  });
  const gone = await db.guestSession.deleteMany({ where: { id: { in: ids } } });
  return gone.count;
}

/**
 * Resolve the caller to a guest, creating one when the cookie is missing,
 * invalid, or expired. Touches lastActive (throttled to one write per
 * 5 min) and extends expiresAt to now + 24 h.
 */
export async function ensureGuest(
  cookies: ReadonlyRequestCookies,
): Promise<GuestIdentity> {
  const raw = cookies.get(GUEST_COOKIE)?.value;
  const guestId = verifyGuestToken(raw);
  const now = new Date();
  if (guestId) {
    const row = await db.guestSession.findUnique({ where: { id: guestId } });
    if (row && row.expiresAt > now) {
      if (now.getTime() - row.lastActive.getTime() > 5 * 60 * 1000) {
        await db.guestSession.update({
          where: { id: row.id },
          data: { lastActive: now, expiresAt: new Date(now.getTime() + GUEST_TTL_MS) },
        });
      }
      return { id: row.id, created: false };
    }
  }
  // New guest: clean up expired guests first (opportunistic, best effort).
  try {
    await cleanupExpiredGuests();
  } catch {
    // Cleanup must never block session creation.
  }
  const id = crypto.randomUUID();
  const created = await db.guestSession.create({
    data: {
      id,
      // tokenHash stores a one-way hash of the guest id (the cookie itself
      // carries the HMAC signature; the raw id is never stored elsewhere).
      tokenHash: createHash("sha256").update(id).digest("hex"),
      expiresAt: new Date(now.getTime() + GUEST_TTL_MS),
    },
  });
  return { id: created.id, created: true };
}

/** Guest id from the request cookie, or null (no creation). */
export async function guestIdFromCookies(
  cookies: ReadonlyRequestCookies,
): Promise<string | null> {
  const raw = cookies.get(GUEST_COOKIE)?.value;
  const guestId = verifyGuestToken(raw);
  if (!guestId) return null;
  const row = await db.guestSession.findUnique({
    where: { id: guestId },
    select: { id: true, expiresAt: true },
  });
  if (!row || row.expiresAt <= new Date()) return null;
  return row.id;
}
