// MindScope V2.0 — GET /api/account/me (Stage 4).
// Returns the caller's identity (logged-in user or anonymous guest)
// with their self-declared age band. Used by the result page for the
// 14–17 youth-interpretation banner. Never returns answers or scores.
import { NextResponse } from "next/server";
import { currentOwner } from "@/lib/account";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  const user = session?.user as { id?: string; email?: string | null; role?: string } | undefined;
  const owner = await currentOwner();
  if (user?.id) {
    return NextResponse.json({
      loggedIn: true,
      userId: user.id,
      email: user.email ?? null,
      role: user.role ?? "USER",
      ageBand: owner.ageBand,
    });
  }
  return NextResponse.json({
    loggedIn: false,
    userId: null,
    guestId: owner.guestId,
    ageBand: owner.ageBand,
  });
}
