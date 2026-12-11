import { NextResponse } from "next/server";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import {
  analyzeVersionPsychometrics,
  MIN_SAMPLE_N,
  type DeidentifiedResponseRow,
  type PsychometricQuestionSpec,
  type VersionPsychometricAnalysis,
} from "@/lib/psychometrics/stats";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const db = await getDb();
    const [tests, versions, sessions, results, feedbacks] = await Promise.all([
      db
        .select({
          id: schema.tests.id,
          slug: schema.tests.slug,
          title: schema.tests.title,
          activeVersionId: schema.tests.activeVersionId,
        })
        .from(schema.tests)
        .orderBy(asc(schema.tests.sortOrder)),
      db
        .select({
          id: schema.testVersions.id,
          versionNumber: schema.testVersions.versionNumber,
          scoringConfig: schema.testVersions.scoringConfig,
        })
        .from(schema.testVersions),
      db
        .select({
          id: schema.testSessions.id,
          testId: schema.testSessions.testId,
          versionId: schema.testSessions.versionId,
          status: schema.testSessions.status,
          elapsedSec: schema.testSessions.elapsedSec,
          startedAt: schema.testSessions.startedAt,
        })
        .from(schema.testSessions),
      db
        .select({
          id: schema.testResults.id,
          testId: schema.testResults.testId,
          versionId: schema.testResults.versionId,
          createdAt: schema.testResults.createdAt,
        })
        .from(schema.testResults),
      db
        .select({
          id: schema.userFeedbacks.id,
          testSlug: schema.userFeedbacks.testSlug,
          accuracyRating: schema.userFeedbacks.accuracyRating,
          lengthRating: schema.userFeedbacks.lengthRating,
          experienceRating: schema.userFeedbacks.experienceRating,
          comment: schema.userFeedbacks.comment,
          createdAt: schema.userFeedbacks.createdAt,
        })
        .from(schema.userFeedbacks)
        .orderBy(desc(schema.userFeedbacks.createdAt)),
    ]);

    const versionMap = new Map(versions.map((v) => [v.id, v]));
    const completedSessions = sessions.filter((s) => s.status === "completed");
    const avgElapsedSec =
      completedSessions.length > 0
        ? Math.round(
            completedSessions.reduce((acc, s) => acc + s.elapsedSec, 0) /
              completedSessions.length
          )
        : 0;

    // 计算各测评当前活跃版本的真实去标识化心理测量学探索统计（严格执行 N >= 30 门槛）
    const byTest = await Promise.all(
      tests.map(async (t) => {
        const tSessions = sessions.filter((s) => s.testId === t.id);
        const tCompleted = tSessions.filter((s) => s.status === "completed");
        const activeVerId = t.activeVersionId;
        const activeCompleted = activeVerId
          ? tCompleted.filter((s) => s.versionId === activeVerId)
          : [];

        let psychometrics: VersionPsychometricAnalysis = {
          status: "INSUFFICIENT_SAMPLE",
          n: activeCompleted.length,
          minN: MIN_SAMPLE_N,
          note: `当前真实完成样本量 N=${activeCompleted.length}（未达最低探索门槛 N=${MIN_SAMPLE_N}），暂不输出信度与项目分析数值。`,
        };

        if (activeVerId && activeCompleted.length >= MIN_SAMPLE_N) {
          const activeVer = versionMap.get(activeVerId);
          const qRows = await db
            .select()
            .from(schema.questions)
            .where(eq(schema.questions.versionId, activeVerId))
            .orderBy(asc(schema.questions.sortOrder));
          const qIds = qRows.map((q) => q.id);
          const optRows =
            qIds.length > 0
              ? await db
                  .select()
                  .from(schema.questionOptions)
                  .where(inArray(schema.questionOptions.questionId, qIds))
              : [];
          const optsByQ = new Map<
            string,
            Array<{ id: string; value: number; isCorrect: boolean }>
          >();
          for (const o of optRows) {
            const list = optsByQ.get(o.questionId) ?? [];
            list.push({
              id: o.id,
              value: o.value,
              isCorrect: o.isCorrect,
            });
            optsByQ.set(o.questionId, list);
          }

          const specs: PsychometricQuestionSpec[] = qRows.map((q) => ({
            id: q.id,
            sortOrder: q.sortOrder,
            dimensionCode: q.dimensionCode,
            assessmentMode: q.assessmentMode,
            reverseScored: q.reverseScored,
            scaleMin: activeVer?.scoringConfig.scaleMin,
            scaleMax: activeVer?.scoringConfig.scaleMax,
            options: optsByQ.get(q.id) ?? [],
          }));

          const sessionIds = activeCompleted.map((s) => s.id);
          const ansRows = await db
            .select({
              sessionId: schema.userAnswers.sessionId,
              questionId: schema.userAnswers.questionId,
              selectedOptionId: schema.userAnswers.selectedOptionId,
              reactionTimeMs: schema.userAnswers.reactionTimeMs,
            })
            .from(schema.userAnswers)
            .where(inArray(schema.userAnswers.sessionId, sessionIds));

          const ansBySession = new Map<string, DeidentifiedResponseRow>();
          for (const sid of sessionIds) {
            ansBySession.set(sid, { answers: {} });
          }
          for (const a of ansRows) {
            const row = ansBySession.get(a.sessionId);
            if (row) {
              row.answers[a.questionId] = {
                selectedOptionId: a.selectedOptionId,
                reactionTimeMs: a.reactionTimeMs,
              };
            }
          }

          psychometrics = analyzeVersionPsychometrics(
            specs,
            Array.from(ansBySession.values()),
            MIN_SAMPLE_N
          );
        }

        return {
          testId: t.id,
          slug: t.slug,
          title: t.title,
          activeVersionNumber: activeVerId
            ? (versionMap.get(activeVerId)?.versionNumber ?? 1)
            : 1,
          totalSessions: tSessions.length,
          completedSessions: tCompleted.length,
          activeVersionCompleted: activeCompleted.length,
          avgElapsedSec:
            tCompleted.length > 0
              ? Math.round(
                  tCompleted.reduce((acc, s) => acc + s.elapsedSec, 0) /
                    tCompleted.length
                )
              : 0,
          psychometrics,
        };
      })
    );

    const lengthCounts = {
      too_short: 0,
      just_right: 0,
      too_long: 0,
    };
    const fbBySlug = new Map<
      string,
      {
        count: number;
        sumAcc: number;
        sumExp: number;
        lengthCounts: { too_short: number; just_right: number; too_long: number };
      }
    >();
    let totalAcc = 0;
    let totalExp = 0;

    for (const fb of feedbacks) {
      totalAcc += fb.accuracyRating;
      totalExp += fb.experienceRating;
      if (fb.lengthRating === "too_short") lengthCounts.too_short += 1;
      else if (fb.lengthRating === "too_long") lengthCounts.too_long += 1;
      else lengthCounts.just_right += 1;

      const cur = fbBySlug.get(fb.testSlug) ?? {
        count: 0,
        sumAcc: 0,
        sumExp: 0,
        lengthCounts: { too_short: 0, just_right: 0, too_long: 0 },
      };
      cur.count += 1;
      cur.sumAcc += fb.accuracyRating;
      cur.sumExp += fb.experienceRating;
      if (fb.lengthRating === "too_short") cur.lengthCounts.too_short += 1;
      else if (fb.lengthRating === "too_long") cur.lengthCounts.too_long += 1;
      else cur.lengthCounts.just_right += 1;
      fbBySlug.set(fb.testSlug, cur);
    }

    const feedbackSummary = {
      totalFeedbacks: feedbacks.length,
      avgAccuracy:
        feedbacks.length > 0
          ? Math.round((totalAcc / feedbacks.length) * 10) / 10
          : 0,
      avgExperience:
        feedbacks.length > 0
          ? Math.round((totalExp / feedbacks.length) * 10) / 10
          : 0,
      lengthCounts,
      byTestFeedback: Array.from(fbBySlug.entries()).map(([testSlug, agg]) => ({
        testSlug,
        count: agg.count,
        avgAccuracy: Math.round((agg.sumAcc / agg.count) * 10) / 10,
        avgExperience: Math.round((agg.sumExp / agg.count) * 10) / 10,
        lengthCounts: agg.lengthCounts,
      })),
      recentComments: feedbacks
        .filter((f) => Boolean(f.comment?.trim()))
        .slice(0, 30)
        .map((f) => ({
          id: f.id,
          testSlug: f.testSlug,
          accuracyRating: f.accuracyRating,
          lengthRating: f.lengthRating,
          experienceRating: f.experienceRating,
          comment: f.comment!.trim(),
          createdAt: f.createdAt.toISOString(),
        })),
    };

    return NextResponse.json({
      deidentifiedSummary: {
        totalTests: tests.length,
        totalSessions: sessions.length,
        completedSessions: completedSessions.length,
        totalResults: results.length,
        avgElapsedSec,
        minPsychometricSampleN: MIN_SAMPLE_N,
        byTest,
        feedbackSummary,
        privacyNote:
          "仅展示去标识化的聚合频次、平均耗时与 N≥30 心理测量学初步探索指标，绝不返回个人身份或单条作答明文。",
      },
    });
  } catch {
    return NextResponse.json({ error: "获取去标识化统计失败" }, { status: 500 });
  }
}
