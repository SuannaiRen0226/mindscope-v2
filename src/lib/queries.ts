import { and, asc, desc, eq, inArray, or } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import * as schema from "@/db/schema";
import type { ActorIdentity } from "./auth";
import { deterministicShuffleOptions } from "./psychometrics/shuffle";
import { getSectionRank, getSlugRankInSection } from "./sections";

export async function listPublishedTests(db: AppDatabase) {
  const testRows = await db
    .select()
    .from(schema.tests)
    .where(eq(schema.tests.isPublished, true))
    .orderBy(asc(schema.tests.sortOrder));

  const versionIds = testRows
    .map((t) => t.activeVersionId)
    .filter((v): v is string => Boolean(v));

  const dimensionsByVersion = new Map<
    string,
    Array<typeof schema.testDimensions.$inferSelect>
  >();
  const questionCountByVersion = new Map<string, number>();

  if (versionIds.length > 0) {
    const dims = await db
      .select()
      .from(schema.testDimensions)
      .where(inArray(schema.testDimensions.versionId, versionIds))
      .orderBy(asc(schema.testDimensions.sortOrder));
    for (const d of dims) {
      const list = dimensionsByVersion.get(d.versionId) ?? [];
      list.push(d);
      dimensionsByVersion.set(d.versionId, list);
    }

    const qs = await db
      .select({
        id: schema.questions.id,
        versionId: schema.questions.versionId,
      })
      .from(schema.questions)
      .where(inArray(schema.questions.versionId, versionIds));
    for (const q of qs) {
      questionCountByVersion.set(
        q.versionId,
        (questionCountByVersion.get(q.versionId) ?? 0) + 1
      );
    }
  }

  return testRows
    .map((t) => {
      const verId = t.activeVersionId ?? "";
      const dims = dimensionsByVersion.get(verId) ?? [];
      return {
        ...t,
        questionCount: questionCountByVersion.get(verId) ?? 0,
        dimensions: dims,
      };
    })
    .sort(
      (a, b) =>
        getSectionRank(a.category) - getSectionRank(b.category) ||
        getSlugRankInSection(a.slug) - getSlugRankInSection(b.slug) ||
        a.sortOrder - b.sortOrder
    );
}

export async function getTestDetailBySlug(db: AppDatabase, slug: string) {
  const testRows = await db
    .select()
    .from(schema.tests)
    .where(eq(schema.tests.slug, slug));
  const test = testRows[0];
  if (!test || !test.isPublished) return null;

  let activeVersion: typeof schema.testVersions.$inferSelect | null = null;
  if (test.activeVersionId) {
    const vers = await db
      .select()
      .from(schema.testVersions)
      .where(eq(schema.testVersions.id, test.activeVersionId));
    activeVersion = vers[0] ?? null;
  }
  if (!activeVersion) {
    const vers = await db
      .select()
      .from(schema.testVersions)
      .where(eq(schema.testVersions.testId, test.id))
      .orderBy(desc(schema.testVersions.versionNumber));
    activeVersion = vers[0] ?? null;
  }

  const dimensions = activeVersion
    ? await db
        .select()
        .from(schema.testDimensions)
        .where(eq(schema.testDimensions.versionId, activeVersion.id))
        .orderBy(asc(schema.testDimensions.sortOrder))
    : [];

  const qs = activeVersion
    ? await db
        .select({ id: schema.questions.id })
        .from(schema.questions)
        .where(eq(schema.questions.versionId, activeVersion.id))
    : [];

  const evRows = await db
    .select()
    .from(schema.psychometricEvidence)
    .where(eq(schema.psychometricEvidence.testId, test.id));

  const refs = await db
    .select()
    .from(schema.researchReferences)
    .where(eq(schema.researchReferences.testId, test.id));

  return {
    test,
    activeVersion,
    dimensions,
    questionCount: qs.length,
    evidence: evRows[0] ?? null,
    references: refs,
  };
}

export async function getSanitizedQuestionsForVersion(
  db: AppDatabase,
  versionId: string,
  sessionId?: string
) {
  // 答题期严格防剧透：不下发 dimensionCode / difficulty / isCorrect / explanation / reverseScored
  const qRows = await db
    .select({
      id: schema.questions.id,
      versionId: schema.questions.versionId,
      questionType: schema.questions.questionType,
      assessmentMode: schema.questions.assessmentMode,
      prompt: schema.questions.prompt,
      stimulus: schema.questions.stimulus,
      timeLimitSec: schema.questions.timeLimitSec,
      sortOrder: schema.questions.sortOrder,
    })
    .from(schema.questions)
    .where(eq(schema.questions.versionId, versionId))
    .orderBy(asc(schema.questions.sortOrder));

  const qIds = qRows.map((q) => q.id);
  const optionsByQ = new Map<
    string,
    Array<{ id: string; label: string; text: string; sortOrder: number }>
  >();

  if (qIds.length > 0) {
    const optRows = await db
      .select({
        id: schema.questionOptions.id,
        questionId: schema.questionOptions.questionId,
        label: schema.questionOptions.label,
        text: schema.questionOptions.text,
        sortOrder: schema.questionOptions.sortOrder,
      })
      .from(schema.questionOptions)
      .where(inArray(schema.questionOptions.questionId, qIds))
      .orderBy(asc(schema.questionOptions.sortOrder));

    for (const o of optRows) {
      const list = optionsByQ.get(o.questionId) ?? [];
      list.push({
        id: o.id,
        label: o.label,
        text: o.text,
        sortOrder: o.sortOrder,
      });
      optionsByQ.set(o.questionId, list);
    }
  }

  return qRows.map((q) => {
    const rawOpts = optionsByQ.get(q.id) ?? [];
    const options = sessionId
      ? deterministicShuffleOptions(rawOpts, sessionId, q.id, q.questionType)
      : rawOpts.map((o) => ({ ...o, originalLabel: o.label }));
    return {
      ...q,
      options,
    };
  });
}

export function buildActorFilter(
  actor: ActorIdentity,
  userCol: typeof schema.testResults.userId | typeof schema.testSessions.userId,
  anonCol: typeof schema.testResults.anonId | typeof schema.testSessions.anonId
) {
  if (actor.user && actor.anonId) {
    return or(eq(userCol, actor.user.id), eq(anonCol, actor.anonId));
  }
  if (actor.user) {
    return eq(userCol, actor.user.id);
  }
  if (actor.anonId) {
    return eq(anonCol, actor.anonId);
  }
  return null;
}

export async function listActorReports(
  db: AppDatabase,
  actor: ActorIdentity
) {
  const filter = buildActorFilter(
    actor,
    schema.testResults.userId,
    schema.testResults.anonId
  );
  if (!filter) return [];

  const results = await db
    .select()
    .from(schema.testResults)
    .where(filter)
    .orderBy(desc(schema.testResults.createdAt));

  if (results.length === 0) return [];

  const testIds = Array.from(new Set(results.map((r) => r.testId)));
  const versionIds = Array.from(new Set(results.map((r) => r.versionId)));

  const testRows = await db
    .select()
    .from(schema.tests)
    .where(inArray(schema.tests.id, testIds));
  const versionRows = await db
    .select()
    .from(schema.testVersions)
    .where(inArray(schema.testVersions.id, versionIds));

  const testMap = new Map(testRows.map((t) => [t.id, t]));
  const versionMap = new Map(versionRows.map((v) => [v.id, v]));

  return results.map((r) => {
    const t = testMap.get(r.testId);
    const v = versionMap.get(r.versionId);
    return {
      resultId: r.id,
      sessionId: r.sessionId,
      testId: r.testId,
      testSlug: t?.slug ?? r.rawSummary.testSlug,
      testTitle: t?.title ?? r.rawSummary.testTitle,
      category: t?.category ?? r.rawSummary.category,
      evidenceTier: t?.evidenceTier ?? r.rawSummary.evidenceTier,
      versionNumber: v?.versionNumber ?? 1,
      rawSummary: r.rawSummary,
      dimensionScores: r.dimensionScores,
      createdAt: r.createdAt,
    };
  });
}

export async function getFullReportBySessionId(
  db: AppDatabase,
  sessionId: string
) {
  const sessionRows = await db
    .select()
    .from(schema.testSessions)
    .where(eq(schema.testSessions.id, sessionId));
  const session = sessionRows[0];
  if (!session) return null;

  const resultRows = await db
    .select()
    .from(schema.testResults)
    .where(eq(schema.testResults.sessionId, sessionId));
  const result = resultRows[0];
  if (!result) return null;

  const [testRows, versionRows, aiRows, evRows, refRows, answerRows, qRows] =
    await Promise.all([
      db.select().from(schema.tests).where(eq(schema.tests.id, result.testId)),
      db
        .select()
        .from(schema.testVersions)
        .where(eq(schema.testVersions.id, result.versionId)),
      db
        .select()
        .from(schema.aiReports)
        .where(eq(schema.aiReports.resultId, result.id)),
      db
        .select()
        .from(schema.psychometricEvidence)
        .where(eq(schema.psychometricEvidence.testId, result.testId)),
      db
        .select()
        .from(schema.researchReferences)
        .where(eq(schema.researchReferences.testId, result.testId)),
      db
        .select()
        .from(schema.userAnswers)
        .where(eq(schema.userAnswers.sessionId, sessionId)),
      db
        .select()
        .from(schema.questions)
        .where(eq(schema.questions.versionId, result.versionId))
        .orderBy(asc(schema.questions.sortOrder)),
    ]);

  const test = testRows[0];
  const version = versionRows[0];
  if (!test || !version) return null;

  // 仅客观任务题目（cognitive 全部客观题 & eq 的 SJT 客观情境题）在报告阶段返回解析
  const objectiveQuestions = qRows.filter(
    (q) => q.assessmentMode === "objective_task"
  );
  const objQIds = objectiveQuestions.map((q) => q.id);
  const optByQ = new Map<string, Array<typeof schema.questionOptions.$inferSelect>>();
  if (objQIds.length > 0) {
    const opts = await db
      .select()
      .from(schema.questionOptions)
      .where(inArray(schema.questionOptions.questionId, objQIds))
      .orderBy(asc(schema.questionOptions.sortOrder));
    for (const o of opts) {
      const list = optByQ.get(o.questionId) ?? [];
      list.push(o);
      optByQ.set(o.questionId, list);
    }
  }

  const answerMap = new Map(answerRows.map((a) => [a.questionId, a]));

  const objectiveReviews = objectiveQuestions.map((q, idx) => {
    const opts = optByQ.get(q.id) ?? [];
    const ans = answerMap.get(q.id);
    const userOption = opts.find((o) => o.id === ans?.selectedOptionId);
    const bestOption =
      opts.find((o) => o.isCorrect) ??
      [...opts].sort((a, b) => b.value - a.value)[0];

    return {
      questionId: q.id,
      order: q.sortOrder || idx + 1,
      dimensionCode: q.dimensionCode,
      difficulty: q.difficulty,
      prompt: q.prompt,
      stimulus: q.stimulus,
      userSelectedLabel: userOption?.label ?? null,
      userSelectedText: userOption?.text ?? "未作答",
      userValue: userOption?.value ?? 0,
      isOptimal:
        bestOption && userOption ? userOption.id === bestOption.id : false,
      bestLabel: bestOption?.label ?? "",
      bestText: bestOption?.text ?? "",
      bestValue: bestOption?.value ?? 0,
      theoreticalNote: q.theoreticalNote ?? null,
      explanation: q.explanation ?? null,
    };
  });

  // 筛查类量表在报告阶段返回逐题作答回看（便于核对近两周/近一月具体体验）
  let screeningReviews: Array<{
    questionId: string;
    order: number;
    prompt: string;
    selectedText: string;
    rawValue: number;
    effectiveScore: number;
    reverseScored: boolean;
  }> = [];

  if (result.scoringModel === "screening_sum" && qRows.length > 0) {
    const allQIds = qRows.map((q) => q.id);
    const allOpts = await db
      .select()
      .from(schema.questionOptions)
      .where(inArray(schema.questionOptions.questionId, allQIds))
      .orderBy(asc(schema.questionOptions.sortOrder));
    const allOptMap = new Map<
      string,
      Array<typeof schema.questionOptions.$inferSelect>
    >();
    for (const o of allOpts) {
      const list = allOptMap.get(o.questionId) ?? [];
      list.push(o);
      allOptMap.set(o.questionId, list);
    }
    screeningReviews = qRows.map((q, idx) => {
      const opts = allOptMap.get(q.id) ?? [];
      const ans = answerMap.get(q.id);
      const userOpt = opts.find((o) => o.id === ans?.selectedOptionId);
      const qMin = opts.length > 0 ? Math.min(...opts.map((o) => o.value)) : 0;
      const qMax = opts.length > 0 ? Math.max(...opts.map((o) => o.value)) : 3;
      const rawValue = userOpt?.value ?? 0;
      const effectiveScore = q.reverseScored ? qMin + qMax - rawValue : rawValue;
      return {
        questionId: q.id,
        order: q.sortOrder || idx + 1,
        prompt: q.prompt,
        selectedText: userOpt?.text ?? "未作答",
        rawValue,
        effectiveScore,
        reverseScored: q.reverseScored,
      };
    });
  }

  const feedbackRows = await db
    .select({
      accuracyRating: schema.userFeedbacks.accuracyRating,
      lengthRating: schema.userFeedbacks.lengthRating,
      experienceRating: schema.userFeedbacks.experienceRating,
      comment: schema.userFeedbacks.comment,
    })
    .from(schema.userFeedbacks)
    .where(eq(schema.userFeedbacks.sessionId, sessionId));

  return {
    session,
    result,
    test,
    version,
    aiReport: aiRows[0] ?? null,
    evidence: evRows[0] ?? null,
    references: refRows,
    objectiveReviews,
    screeningReviews,
    feedback: feedbackRows[0] ?? null,
  };
}

export async function listAllScienceEntries(db: AppDatabase) {
  const testRows = await db
    .select()
    .from(schema.tests)
    .where(eq(schema.tests.isPublished, true))
    .orderBy(asc(schema.tests.sortOrder));

  const testIds = testRows.map((t) => t.id);
  const [evidences, references, completedSessions] = await Promise.all([
    testIds.length > 0
      ? db
          .select()
          .from(schema.psychometricEvidence)
          .where(inArray(schema.psychometricEvidence.testId, testIds))
      : [],
    testIds.length > 0
      ? db
          .select()
          .from(schema.researchReferences)
          .where(inArray(schema.researchReferences.testId, testIds))
      : [],
    testIds.length > 0
      ? db
          .select({
            testId: schema.testSessions.testId,
            versionId: schema.testSessions.versionId,
          })
          .from(schema.testSessions)
          .where(
            and(
              inArray(schema.testSessions.testId, testIds),
              eq(schema.testSessions.status, "completed")
            )
          )
      : [],
  ]);

  const evMap = new Map(evidences.map((e) => [e.testId, e]));
  const refMap = new Map<
    string,
    Array<typeof schema.researchReferences.$inferSelect>
  >();
  for (const r of references) {
    if (!r.testId) continue;
    const list = refMap.get(r.testId) ?? [];
    list.push(r);
    refMap.set(r.testId, list);
  }

  const sampleCountMap = new Map<string, number>();
  for (const s of completedSessions) {
    sampleCountMap.set(s.testId, (sampleCountMap.get(s.testId) ?? 0) + 1);
  }

  return testRows
    .sort(
      (a, b) =>
        getSectionRank(a.category) - getSectionRank(b.category) ||
        getSlugRankInSection(a.slug) - getSlugRankInSection(b.slug) ||
        a.sortOrder - b.sortOrder
    )
    .map((t) => ({
      test: t,
      evidence: evMap.get(t.id) ?? null,
      references: refMap.get(t.id) ?? [],
      completedSampleCount: sampleCountMap.get(t.id) ?? 0,
    }));
}

export async function getActorFavoriteTestIds(
  db: AppDatabase,
  actor: ActorIdentity
): Promise<string[]> {
  const cond =
    actor.user && actor.anonId
      ? or(
          eq(schema.userFavorites.userId, actor.user.id),
          eq(schema.userFavorites.anonId, actor.anonId)
        )
      : actor.user
        ? eq(schema.userFavorites.userId, actor.user.id)
        : actor.anonId
          ? eq(schema.userFavorites.anonId, actor.anonId)
          : null;
  if (!cond) return [];
  const rows = await db
    .select({ testId: schema.userFavorites.testId })
    .from(schema.userFavorites)
    .where(cond);
  return Array.from(new Set(rows.map((r) => r.testId)));
}

export async function getActiveSessionForTest(
  db: AppDatabase,
  testId: string,
  actor: ActorIdentity
) {
  const filter = buildActorFilter(
    actor,
    schema.testSessions.userId,
    schema.testSessions.anonId
  );
  if (!filter) return null;

  const rows = await db
    .select()
    .from(schema.testSessions)
    .where(
      and(
        eq(schema.testSessions.testId, testId),
        eq(schema.testSessions.status, "in_progress"),
        filter
      )
    )
    .orderBy(desc(schema.testSessions.startedAt));
  return rows[0] ?? null;
}
