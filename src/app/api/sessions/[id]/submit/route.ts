import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { asc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { canAccessRecord, getActorIdentity } from "@/lib/auth";
import { computeAssessmentScore } from "@/lib/scoring";
import { generateAssessmentReportAnalysis } from "@/lib/ai/provider";

const submitSchema = z.object({
  elapsedSec: z.number().int().min(0).max(86_400).optional(),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedOptionId: z.string().min(1),
        numericValue: z.number().optional().nullable(),
        reactionTimeMs: z.number().int().min(0).max(600_000).optional().nullable(),
      })
    )
    .optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = submitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "提交参数无效" }, { status: 400 });
    }

    const db = await getDb();
    const actor = await getActorIdentity();
    const sessions = await db
      .select()
      .from(schema.testSessions)
      .where(eq(schema.testSessions.id, sessionId));
    const session = sessions[0];
    if (!session) {
      return NextResponse.json({ error: "会话不存在" }, { status: 404 });
    }
    if (!canAccessRecord(session, actor)) {
      return NextResponse.json({ error: "无权提交该会话" }, { status: 403 });
    }

    // 幂等防护：已完成则直接返回原结果 ID
    if (session.status === "completed") {
      const existingRes = await db
        .select({ id: schema.testResults.id })
        .from(schema.testResults)
        .where(eq(schema.testResults.sessionId, sessionId));
      if (existingRes[0]) {
        return NextResponse.json({
          sessionId,
          resultId: existingRes[0].id,
          alreadyCompleted: true,
        });
      }
    }

    // 同步客户端随提交附带的增量作答兜底（单次批量 upsert，避免多题并发阻塞 Vercel Serverless）
    const payloadAnswers = parsed.data.answers ?? [];
    if (payloadAnswers.length > 0) {
      const deduped = new Map<string, (typeof payloadAnswers)[number]>();
      for (const item of payloadAnswers) {
        deduped.set(item.questionId, item);
      }
      const now = new Date();
      const batch = Array.from(deduped.values()).map((item) => ({
        id: `ans_${randomUUID()}`,
        sessionId,
        questionId: item.questionId,
        selectedOptionId: item.selectedOptionId,
        numericValue: item.numericValue ?? null,
        reactionTimeMs: item.reactionTimeMs ?? null,
        answeredAt: now,
      }));
      await db
        .insert(schema.userAnswers)
        .values(batch)
        .onConflictDoUpdate({
          target: [schema.userAnswers.sessionId, schema.userAnswers.questionId],
          set: {
            selectedOptionId: sql`excluded.selected_option_id`,
            numericValue: sql`excluded.numeric_value`,
            reactionTimeMs: sql`excluded.reaction_time_ms`,
            answeredAt: now,
          },
        });
    }

    const [tests, versions, dimensions, questionRows, savedAnswers] =
      await Promise.all([
        db
          .select()
          .from(schema.tests)
          .where(eq(schema.tests.id, session.testId)),
        db
          .select()
          .from(schema.testVersions)
          .where(eq(schema.testVersions.id, session.versionId)),
        db
          .select()
          .from(schema.testDimensions)
          .where(eq(schema.testDimensions.versionId, session.versionId))
          .orderBy(asc(schema.testDimensions.sortOrder)),
        db
          .select()
          .from(schema.questions)
          .where(eq(schema.questions.versionId, session.versionId))
          .orderBy(asc(schema.questions.sortOrder)),
        db
          .select()
          .from(schema.userAnswers)
          .where(eq(schema.userAnswers.sessionId, sessionId)),
      ]);

    const test = tests[0];
    const version = versions[0];
    if (!test || !version) {
      return NextResponse.json({ error: "测评版本数据异常" }, { status: 404 });
    }

    const qIds = questionRows.map((q) => q.id);
    const optRows =
      qIds.length > 0
        ? await db
            .select()
            .from(schema.questionOptions)
            .where(inArray(schema.questionOptions.questionId, qIds))
            .orderBy(asc(schema.questionOptions.sortOrder))
        : [];

    const optsByQ = new Map<string, Array<typeof schema.questionOptions.$inferSelect>>();
    for (const o of optRows) {
      const list = optsByQ.get(o.questionId) ?? [];
      list.push(o);
      optsByQ.set(o.questionId, list);
    }

    // 校验所有题目必须已作答（允许先检查并指出缺失题号）
    const answerMap = new Map(savedAnswers.map((a) => [a.questionId, a]));
    const missingIndexes: number[] = [];
    const missingQuestionIds: string[] = [];

    questionRows.forEach((q, idx) => {
      const ans = answerMap.get(q.id);
      const opts = optsByQ.get(q.id) ?? [];
      const valid =
        ans?.selectedOptionId &&
        opts.some((o) => o.id === ans.selectedOptionId);
      if (!valid) {
        missingIndexes.push(idx);
        missingQuestionIds.push(q.id);
      }
    });

    if (missingIndexes.length > 0) {
      return NextResponse.json(
        {
          error: `仍有 ${missingIndexes.length} 道题目尚未作答，请补齐后再提交`,
          missingIndexes,
          missingQuestionIds,
        },
        { status: 400 }
      );
    }

    const totalElapsedSec = Math.max(
      session.elapsedSec,
      parsed.data.elapsedSec ?? 0
    );

    const scoringQuestions = questionRows.map((q) => ({
      id: q.id,
      dimensionCode: q.dimensionCode,
      secondaryDimensionCode: q.secondaryDimensionCode,
      questionType: q.questionType,
      assessmentMode: q.assessmentMode,
      difficulty: q.difficulty,
      reverseScored: q.reverseScored,
      weight: q.weight,
      options: (optsByQ.get(q.id) ?? []).map((o) => ({
        id: o.id,
        label: o.label,
        text: o.text,
        value: o.value,
        pole: o.pole,
        isCorrect: o.isCorrect,
      })),
    }));

    const scoreOut = computeAssessmentScore({
      test: {
        slug: test.slug,
        title: test.title,
        category: test.category,
        evidenceTier: test.evidenceTier,
      },
      scoringConfig: version.scoringConfig,
      dimensions,
      questions: scoringQuestions,
      answers: savedAnswers.map((a) => ({
        questionId: a.questionId,
        selectedOptionId: a.selectedOptionId,
        numericValue: a.numericValue,
        reactionTimeMs: a.reactionTimeMs,
      })),
      totalElapsedSec,
    });

    const resultId = `res_${randomUUID()}`;
    await db.insert(schema.testResults).values({
      id: resultId,
      sessionId,
      testId: test.id,
      versionId: version.id,
      userId: session.userId,
      anonId: session.anonId,
      scoringModel: scoreOut.scoringModel,
      rawSummary: scoreOut.rawSummary,
      dimensionScores: scoreOut.dimensionScores,
      difficultyBreakdown: scoreOut.difficultyBreakdown,
      timingStats: scoreOut.timingStats,
      interpretationScope: scoreOut.interpretationScope,
      normativeNote: scoreOut.normativeNote,
      confidenceNote: scoreOut.confidenceNote,
    });

    const aiAnalysis = await generateAssessmentReportAnalysis({
      testSlug: test.slug,
      testTitle: test.title,
      theoreticalBasis: test.theoreticalBasis,
      limitations: test.limitations,
      ...scoreOut,
    });

    await db.insert(schema.aiReports).values({
      id: `ai_${randomUUID()}`,
      resultId,
      provider: aiAnalysis.provider,
      modelName: aiAnalysis.modelName,
      promptVersion: aiAnalysis.promptVersion,
      sections: aiAnalysis.sections,
      safetyNotices: aiAnalysis.safetyNotices,
    });

    await db
      .update(schema.testSessions)
      .set({
        status: "completed",
        elapsedSec: totalElapsedSec,
        completedAt: new Date(),
      })
      .where(eq(schema.testSessions.id, sessionId));

    return NextResponse.json({
      sessionId,
      resultId,
      alreadyCompleted: false,
    });
  } catch {
    return NextResponse.json(
      { error: "提交测评并生成报告失败" },
      { status: 500 }
    );
  }
}
