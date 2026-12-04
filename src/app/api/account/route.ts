// MindScope V2.0 — DELETE /api/account (Stage 4): hard-delete the
// account and ALL personal data. Requires a logged-in user.
// Deletes, in one transaction: the user's sessions (cascades to
// answers, frozen results and AI reports), consent records, and the
// User row itself. AdminAuditLog actor is set to null by the schema;
// de-identified ResearchContribution rows are NOT linked to any user
// and are therefore untouched (they contain no personal data).
// After this call the client must sign out; the session cookie is
// cleared here as well.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth, signOut } from "@/auth";
import { jsonError } from "@/lib/api";

export async function DELETE() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;
  if (!userId) return jsonError(401, "请先登录。");
  await db.$transaction(async (tx) => {
    await tx.assessmentSession.deleteMany({ where: { userId } });
    await tx.consentRecord.deleteMany({ where: { userId } });
    await tx.aIReport.deleteMany({ where: { userId } });
    await tx.user.delete({ where: { id: userId } });
  });
  await signOut({ redirect: false }).catch(() => undefined);
  // Belt and braces: explicitly clear the Auth.js session cookies so a
  // deleted account can never be read back from a stale cookie.
  const res = NextResponse.json({ ok: true });
  for (const name of ["authjs.session-token", "__Secure-authjs.session-token"]) {
    res.cookies.set(name, "", { path: "/", maxAge: 0 });
  }
  return res;
}
