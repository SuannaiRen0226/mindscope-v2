// MindScope V2.0 — account helpers (Stage 4): current user, guest claim,
// age band, consent lookup. Server-only.
import { createHash } from "crypto";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { guestIdFromCookies } from "@/lib/guest";

import type { CurrentOwner } from "@/lib/consent";
export type { CurrentOwner } from "@/lib/consent";
export { researchContributionAllowed } from "@/lib/consent";

/** Resolve the caller: logged-in user wins, otherwise the guest. */
export async function currentOwner(): Promise<CurrentOwner> {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;
  const jar = await cookies();
  const guestId = await guestIdFromCookies(jar);
  let ageBand: string | null = null;
  if (userId) {
    const u = await db.user.findUnique({ where: { id: userId }, select: { ageBand: true } });
    ageBand = u?.ageBand ?? null;
  } else if (guestId) {
    const g = await db.guestSession.findUnique({ where: { id: guestId }, select: { ageBand: true } });
    ageBand = g?.ageBand ?? null;
  }
  return { userId, guestId, ageBand };
}

export function guestTokenHash(guestId: string): string {
  return createHash("sha256").update(guestId).digest("hex");
}

/**
 * Claim the current guest's sessions/results into the logged-in account.
 * Idempotent: only rows with userId null are touched. Runs on /account
 * load and after login/register.
 */
export async function claimGuestToUser(userId: string): Promise<{ sessions: number; results: number }> {
  const jar = await cookies();
  const guestId = await guestIdFromCookies(jar);
  if (!guestId) return { sessions: 0, results: 0 };
  const sessions = await db.assessmentSession.updateMany({
    where: { guestSessionId: guestId, userId: null },
    data: { userId },
  });
  const results = await db.assessmentResult.updateMany({
    where: { session: { guestSessionId: guestId }, userId: null },
    data: { userId },
  });
  return { sessions: sessions.count, results: results.count };
}

/** Latest explicit consent of a given type for this owner. */
export async function latestConsent(
  owner: CurrentOwner,
  type: "PERSONAL_STORAGE" | "DEIDENTIFIED_RESEARCH" | "GUARDIAN_CONFIRMED",
): Promise<boolean> {
  const row = await db.consentRecord.findFirst({
    where: {
      type,
      OR: [
        ...(owner.userId ? [{ userId: owner.userId }] : []),
        ...(owner.guestId ? [{ guestTokenHash: guestTokenHash(owner.guestId) }] : []),
      ],
    },
    orderBy: { timestamp: "desc" },
  });
  return row?.granted ?? false;
}


