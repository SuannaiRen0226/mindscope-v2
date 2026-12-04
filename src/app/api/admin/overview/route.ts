// MindScope V2.0 — admin overview counts (Stage 5). ADMIN only.
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  const [tests, versions, users, sessions, contributions, results] = await Promise.all([
    db.test.count(),
    db.testVersion.count(),
    db.user.count(),
    db.assessmentSession.count(),
    db.researchContribution.count(),
    db.assessmentResult.count(),
  ]);
  const perVersion = await db.testVersion.findMany({
    orderBy: [{ test: { slug: "asc" } }, { versionCode: "desc" }],
    select: {
      id: true,
      versionCode: true,
      status: true,
      test: { select: { slug: true, name: true } },
      _count: { select: { sessions: true, contributions: true } },
    },
  });
  return NextResponse.json({
    counts: { tests, versions, users, sessions, contributions, results },
    perVersion: perVersion.map((v) => ({
      versionId: v.id,
      slug: v.test.slug,
      name: v.test.name,
      versionCode: v.versionCode,
      status: v.status,
      sessions: v._count.sessions,
      contributions: v._count.contributions,
    })),
  });
}
