// MindScope V2.0 — admin version detail (Stage 5). ADMIN only.
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  const { id } = await ctx.params;
  const v = await db.testVersion.findUnique({
    where: { id },
    include: {
      test: true,
      dimensions: { orderBy: { displayOrder: "asc" } },
      questions: { orderBy: { questionCode: "asc" } },
      evidence: true,
      references: true,
      _count: { select: { sessions: true, contributions: true } },
    },
  });
  if (!v) return NextResponse.json({ error: "版本不存在" }, { status: 404 });
  return NextResponse.json({
    version: {
      id: v.id,
      versionCode: v.versionCode,
      status: v.status,
      changelog: v.changelog,
      publishedAt: v.publishedAt,
      test: { slug: v.test.slug, name: v.test.name },
      sessions: v._count.sessions,
      contributions: v._count.contributions,
      dimensions: v.dimensions,
      questions: v.questions.map((q) => ({
        id: q.id,
        questionCode: q.questionCode,
        stem: q.stem,
        enStem: (q.payloadJson as Record<string, unknown>)?.enStem ?? null,
        responseType: q.responseType,
        difficulty: q.difficulty,
        subDimension: q.subDimension,
        reverseScored: q.reverseScored,
        explanation: q.explanation,
        source: q.source,
        designBasis: q.designBasis,
        reviewStatus: q.reviewStatus,
      })),
      evidence: v.evidence,
      references: v.references,
    },
  });
}
