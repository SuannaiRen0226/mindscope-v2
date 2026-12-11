import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { canAccessRecord, getActorIdentity } from "@/lib/auth";
import { generateAssessmentReportAnalysis } from "@/lib/ai/provider";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { getFullReportBySessionId } from "@/lib/queries";

export async function POST(
  _req: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await context.params;
    const db = await getDb();
    const actor = await getActorIdentity();
    const reportData = await getFullReportBySessionId(db, sessionId);
    if (!reportData) {
      return NextResponse.json({ error: "测评结果不存在" }, { status: 404 });
    }
    if (!canAccessRecord(reportData.session, actor)) {
      return NextResponse.json({ error: "无权操作该报告" }, { status: 403 });
    }

    const rateKey = actor.user?.id || actor.anonId || `session:${sessionId}`;
    const limit = checkRateLimit(`ai_regen:${rateKey}`);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `请求过于频繁，请在 ${limit.retryAfterSec} 秒后再试（每分钟限 10 次）`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSec) },
        }
      );
    }

    const { result, test } = reportData;
    const generated = await generateAssessmentReportAnalysis({
      testSlug: test.slug,
      testTitle: test.title,
      theoreticalBasis: test.theoreticalBasis,
      limitations: test.limitations,
      rawSummary: result.rawSummary,
      dimensionScores: result.dimensionScores,
      difficultyBreakdown: result.difficultyBreakdown,
      timingStats: result.timingStats,
      interpretationScope: result.interpretationScope,
      normativeNote: result.normativeNote,
      confidenceNote: result.confidenceNote,
    });

    const [saved] = await db
      .insert(schema.aiReports)
      .values({
        id: `ai_${randomUUID()}`,
        resultId: result.id,
        provider: generated.provider,
        modelName: generated.modelName,
        promptVersion: generated.promptVersion,
        sections: generated.sections,
        safetyNotices: generated.safetyNotices,
      })
      .onConflictDoUpdate({
        target: schema.aiReports.resultId,
        set: {
          provider: generated.provider,
          modelName: generated.modelName,
          promptVersion: generated.promptVersion,
          sections: generated.sections,
          safetyNotices: generated.safetyNotices,
          generatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({ aiReport: saved });
  } catch {
    return NextResponse.json({ error: "重新生成解读失败" }, { status: 500 });
  }
}
