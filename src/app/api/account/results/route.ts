// MindScope V2.0 — GET /api/account/results (Stage 4).
// History for the logged-in user (after guest claim) or the current
// guest. Returns frozen results with normalized dimension rows so the
// account page can render history and longitudinal comparison without
// re-scoring anything.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentOwner } from "@/lib/account";
import { normalizeScore } from "@/lib/ai/normalize";

type AnyRecord = Record<string, unknown>;

export async function GET() {
  const owner = await currentOwner();
  const where: AnyRecord = {};
  if (owner.userId) {
    where.userId = owner.userId;
  } else if (owner.guestId) {
    where.session = { guestSessionId: owner.guestId };
  } else {
    return NextResponse.json({ results: [] });
  }
  const rows = await db.assessmentResult.findMany({
    where: where as never,
    include: {
      session: { select: { formCode: true } },
      testVersion: { include: { test: { select: { slug: true, name: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const results = rows.map((r) => {
    const stored = r.scoresJson as { score: AnyRecord; version: string };
    const normalized = normalizeScore(r.testVersion.test.slug, stored.score, r.headline);
    return {
      id: r.id,
      testSlug: r.testVersion.test.slug,
      testName: r.testVersion.test.name,
      version: stored.version,
      formCode: r.session.formCode,
      headline: r.headline,
      durationSec: r.durationSec,
      createdAt: r.createdAt,
      rows: normalized.rows,
    };
  });
  return NextResponse.json({ results });
}
