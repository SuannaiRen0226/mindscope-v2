import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import { asc, eq, inArray } from "drizzle-orm";
import * as schema from "@/db/schema";
import { SCHEMA_BOOTSTRAP_SQL } from "@/db/bootstrap";
import { seedDatabase } from "@/db/seed";
import { computeAssessmentScore } from "@/lib/scoring";
import { generateAssessmentReportAnalysis } from "@/lib/ai/provider";
import { cloneActiveVersionForEdit } from "@/lib/admin-versioning";
import { bindAnonRecordsToUser } from "@/lib/auth";

describe("数据库全链路集成验证（Seed + 双轨计分 + 后台版本递增）", () => {
  let tmpDir: string;
  let client: PGlite;
  let db: PgliteDatabase<typeof schema>;

  beforeAll(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mindscope-test-"));
    client = new PGlite(tmpDir);
    await client.waitReady;
    await client.exec(SCHEMA_BOOTSTRAP_SQL);
    db = drizzle(client, { schema });
  }, 30_000);

  afterAll(async () => {
    await client.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("幂等初始化、Big Five/EQ/MBTI/PHQ-9 计算、无损版本升级与用户反馈全链路", async () => {
    const res1 = await seedDatabase(db);
    expect(res1.seededTests).toBe(7);
    expect(res1.seededQuestions).toBe(240);

    const res2 = await seedDatabase(db);
    expect(res2.seededTests).toBe(0);
    expect(res2.seededQuestions).toBe(0);

    // 1. 验证情商 (eq) 完整出分与报告生成
    const [eqTestRow] = await db
      .select()
      .from(schema.tests)
      .where(eq(schema.tests.slug, "eq"));
    const [eqVer] = await db
      .select()
      .from(schema.testVersions)
      .where(eq(schema.testVersions.id, eqTestRow.activeVersionId!));
    const eqDims = await db
      .select()
      .from(schema.testDimensions)
      .where(eq(schema.testDimensions.versionId, eqVer.id))
      .orderBy(asc(schema.testDimensions.sortOrder));
    const eqQs = await db
      .select()
      .from(schema.questions)
      .where(eq(schema.questions.versionId, eqVer.id))
      .orderBy(asc(schema.questions.sortOrder));
    const eqOpts = await db
      .select()
      .from(schema.questionOptions)
      .where(inArray(schema.questionOptions.questionId, eqQs.map((q) => q.id)));

    const eqScore = computeAssessmentScore({
      test: {
        slug: eqTestRow.slug,
        title: eqTestRow.title,
        category: eqTestRow.category,
        evidenceTier: eqTestRow.evidenceTier,
      },
      scoringConfig: eqVer.scoringConfig,
      dimensions: eqDims,
      questions: eqQs.map((q) => ({
        ...q,
        options: eqOpts.filter((o) => o.questionId === q.id),
      })),
      answers: eqQs.map((q) => {
        const opts = eqOpts.filter((o) => o.questionId === q.id);
        const picked =
          q.assessmentMode === "objective_task"
            ? opts.find((o) => o.isCorrect)!
            : opts[opts.length - 1];
        return { questionId: q.id, selectedOptionId: picked.id };
      }),
      totalElapsedSec: 210,
    });

    expect(eqScore.rawSummary.objectiveVsSubjectiveGap?.objectivePercent).toBe(100);
    const eqAi = await generateAssessmentReportAnalysis({
      testSlug: eqTestRow.slug,
      testTitle: eqTestRow.title,
      theoreticalBasis: eqTestRow.theoreticalBasis,
      limitations: eqTestRow.limitations,
      ...eqScore,
    });
    expect(eqAi.sections.dimensionAnalyses).toHaveLength(5);

    // 2. 验证 MBTI (mbti) 中间带提取与报告生成
    const [mbtiRow] = await db
      .select()
      .from(schema.tests)
      .where(eq(schema.tests.slug, "mbti"));
    const [mbtiVer] = await db
      .select()
      .from(schema.testVersions)
      .where(eq(schema.testVersions.id, mbtiRow.activeVersionId!));
    const mbtiDims = await db
      .select()
      .from(schema.testDimensions)
      .where(eq(schema.testDimensions.versionId, mbtiVer.id))
      .orderBy(asc(schema.testDimensions.sortOrder));
    const mbtiQs = await db
      .select()
      .from(schema.questions)
      .where(eq(schema.questions.versionId, mbtiVer.id))
      .orderBy(asc(schema.questions.sortOrder));
    const mbtiOpts = await db
      .select()
      .from(schema.questionOptions)
      .where(inArray(schema.questionOptions.questionId, mbtiQs.map((q) => q.id)));

    const perAxis: Record<string, number> = {};
    const mbtiScore = computeAssessmentScore({
      test: {
        slug: mbtiRow.slug,
        title: mbtiRow.title,
        category: mbtiRow.category,
        evidenceTier: mbtiRow.evidenceTier,
      },
      scoringConfig: mbtiVer.scoringConfig,
      dimensions: mbtiDims,
      questions: mbtiQs.map((q) => ({
        ...q,
        options: mbtiOpts.filter((o) => o.questionId === q.id),
      })),
      answers: mbtiQs.map((q) => {
        const count = perAxis[q.dimensionCode] ?? 0;
        perAxis[q.dimensionCode] = count + 1;
        const qOpts = mbtiOpts.filter((o) => o.questionId === q.id);
        const middleOpt = qOpts.find((o) => o.pole === "middle");
        const picked =
          count >= 14 && middleOpt
            ? middleOpt
            : qOpts.find(
                (o) =>
                  o.pole === (count < 7 ? q.dimensionCode[0] : q.dimensionCode[1]) &&
                  o.value === 2
              )!;
        return { questionId: q.id, selectedOptionId: picked.id };
      }),
      totalElapsedSec: 300,
    });
    expect(mbtiScore.rawSummary.mbtiUncertainAxes).toEqual([
      "E/I",
      "S/N",
      "T/F",
      "J/P",
    ]);

    // 3. 验证后台修改题目自动递增版本号至 v2 并保留 v1 关联完好
    const [adminRow] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.role, "admin"));
    const cloned = await cloneActiveVersionForEdit(
      db,
      eqTestRow.id,
      {
        id: adminRow.id,
        email: adminRow.email,
        displayName: adminRow.displayName,
        role: "admin",
        privacySettings: adminRow.privacySettings,
        createdAt: adminRow.createdAt,
      },
      "测试修改题干自动升级版本号"
    );

    expect(cloned.newVersionNumber).toBe(2);
    expect(cloned.questionIdMap.size).toBe(40);

    const [updatedEqTest] = await db
      .select()
      .from(schema.tests)
      .where(eq(schema.tests.id, eqTestRow.id));
    expect(updatedEqTest.activeVersionId).toBe(cloned.newVersionId);

    // 原 v1 题库仍然完好保留 40 题
    const v1Questions = await db
      .select()
      .from(schema.questions)
      .where(eq(schema.questions.versionId, eqVer.id));
    expect(v1Questions).toHaveLength(40);

    // 4. 验证 PHQ-9 筛查计分与第 9 题危机求助标记（12356 提示）
    const [phq9Row] = await db
      .select()
      .from(schema.tests)
      .where(eq(schema.tests.slug, "phq9"));
    const [phq9Ver] = await db
      .select()
      .from(schema.testVersions)
      .where(eq(schema.testVersions.id, phq9Row.activeVersionId!));
    const phq9Dims = await db
      .select()
      .from(schema.testDimensions)
      .where(eq(schema.testDimensions.versionId, phq9Ver.id))
      .orderBy(asc(schema.testDimensions.sortOrder));
    const phq9Qs = await db
      .select()
      .from(schema.questions)
      .where(eq(schema.questions.versionId, phq9Ver.id))
      .orderBy(asc(schema.questions.sortOrder));
    const phq9Opts = await db
      .select()
      .from(schema.questionOptions)
      .where(inArray(schema.questionOptions.questionId, phq9Qs.map((q) => q.id)));

    const phq9Score = computeAssessmentScore({
      test: {
        slug: phq9Row.slug,
        title: phq9Row.title,
        category: phq9Row.category,
        evidenceTier: phq9Row.evidenceTier,
      },
      scoringConfig: phq9Ver.scoringConfig,
      dimensions: phq9Dims,
      questions: phq9Qs.map((q) => ({
        ...q,
        options: phq9Opts.filter((o) => o.questionId === q.id),
      })),
      answers: phq9Qs.map((q, idx) => {
        const opts = phq9Opts.filter((o) => o.questionId === q.id);
        const targetVal = idx === 8 ? 1 : 0;
        const picked = opts.find((o) => o.value === targetVal)!;
        return { questionId: q.id, selectedOptionId: picked.id };
      }),
      totalElapsedSec: 45,
    });

    expect(phq9Score.scoringModel).toBe("screening_sum");
    expect(phq9Score.rawSummary.screening?.selfHarmFlag).toBe(true);

    const phq9Ai = await generateAssessmentReportAnalysis({
      testSlug: phq9Row.slug,
      testTitle: phq9Row.title,
      theoreticalBasis: phq9Row.theoreticalBasis,
      limitations: phq9Row.limitations,
      ...phq9Score,
    });
    expect(phq9Ai.sections.overview).toContain("12356");

    // 5. 验证用户反馈写入与唯一 sessionId 幂等更新，以及匿名绑定用户同步 userFeedbacks
    await db.insert(schema.testSessions).values({
      id: "sess_feedback_flow_1",
      testId: eqTestRow.id,
      versionId: eqVer.id,
      anonId: "anon_bind_flow_1",
      status: "completed",
      currentIndex: 40,
      elapsedSec: 180,
      completedAt: new Date(),
    });
    await db.insert(schema.userFeedbacks).values({
      id: "fb_flow_1",
      sessionId: "sess_feedback_flow_1",
      testSlug: "eq",
      anonId: "anon_bind_flow_1",
      accuracyRating: 4,
      lengthRating: "just_right",
      experienceRating: 5,
      comment: "整体顺畅",
    });
    await db
      .insert(schema.userFeedbacks)
      .values({
        id: "fb_flow_ignored",
        sessionId: "sess_feedback_flow_1",
        testSlug: "eq",
        accuracyRating: 5,
        lengthRating: "too_short",
        experienceRating: 5,
        comment: "更新后的反馈",
      })
      .onConflictDoUpdate({
        target: schema.userFeedbacks.sessionId,
        set: {
          accuracyRating: 5,
          lengthRating: "too_short",
          comment: "更新后的反馈",
        },
      });
    await bindAnonRecordsToUser(db, "anon_bind_flow_1", adminRow.id);
    const fbRows = await db
      .select()
      .from(schema.userFeedbacks)
      .where(eq(schema.userFeedbacks.sessionId, "sess_feedback_flow_1"));
    expect(fbRows).toHaveLength(1);
    expect(fbRows[0].accuracyRating).toBe(5);
    expect(fbRows[0].lengthRating).toBe("too_short");
    expect(fbRows[0].userId).toBe(adminRow.id);

    // 6. 验证官方系统种子检测到题量变化时自动无损升级至 v2（保留 v1 历史）
    const [pssTestBefore] = await db
      .select()
      .from(schema.tests)
      .where(eq(schema.tests.slug, "pss"));
    const pssV1Id = pssTestBefore.activeVersionId!;
    await db
      .delete(schema.questions)
      .where(eq(schema.questions.id, "q_pss_v1_01"));

    const upgradeRes = await seedDatabase(db);
    expect(upgradeRes.seededTests).toBe(1);
    expect(upgradeRes.seededQuestions).toBe(10);

    const [pssTestAfter] = await db
      .select()
      .from(schema.tests)
      .where(eq(schema.tests.slug, "pss"));
    expect(pssTestAfter.activeVersionId).not.toBe(pssV1Id);
    const pssV2Questions = await db
      .select()
      .from(schema.questions)
      .where(eq(schema.questions.versionId, pssTestAfter.activeVersionId!));
    expect(pssV2Questions).toHaveLength(10);
  }, 30_000);
});
