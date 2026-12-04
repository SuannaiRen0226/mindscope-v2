// MindScope V2.0 — shared API helpers (Stage 3).
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ensureGuest, guestIdFromCookies, makeGuestToken, GUEST_COOKIE, GUEST_TTL_MS } from "./guest";

export function jsonError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

/** Resolve the caller to a guest id, creating the guest (and its cookie)
 *  when needed. Returns the id plus a flag for the caller to set the
 *  cookie on its response. */
export async function resolveGuestForWrite(): Promise<{ guestId: string; setCookie: boolean }> {
  const jar = await cookies();
  const g = await ensureGuest(jar);
  return { guestId: g.id, setCookie: g.created };
}

/** Guest id for read-only routes (no creation, no cookie write). */
export async function resolveGuestForRead(): Promise<string | null> {
  const jar = await cookies();
  return guestIdFromCookies(jar);
}

/** Attach the guest cookie to a response when a fresh guest was created. */
export function withGuestCookie(res: NextResponse, guestId: string, setCookie: boolean): NextResponse {
  if (setCookie) {
    res.cookies.set(GUEST_COOKIE, makeGuestToken(guestId), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: Math.floor(GUEST_TTL_MS / 1000),
    });
  }
  return res;
}
