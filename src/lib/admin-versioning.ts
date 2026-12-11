import { randomUUID } from "node:crypto";
import { asc, desc, eq, inArray } from "drizzle-orm";
import type { AppDatabase } from "@/db";
import * as schema from "@/db/schema";
import type { AuthUser } from "@/lib/auth";

export async function writeAdminAuditLog(
  db: AppDatabase,
  actor: AuthUser,
  params: {
    action: string;
    targetType: string;
    targetId: string;
    versionTag?: string | null;
    summary: string;
    sourceNote?: string;
  }
): Promise<void> {
  await db.insert(schema.adminAuditLogs).values({
    id: `audit_${randomUUID()}`,
    actorUserId: actor.id,
    actorEmail: actor.email,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId,
    versionTag: params.versionTag ?? null,
    summary: params.summary,
    sourceNote: params.sourceNote?.trim() || "admin_console",
  });
}

export async function cloneActiveVersionForEdit(
  db: AppDatabase,
  testId: string,
  actor: AuthUser,
  changelog: string,
  overrideScoringConfig?: typeof schema.testVersions.$inferInsert["scoringConfig"]
): Promise<{
  newVersionId: string;
  newVersionNumber: number;
  questionIdMap: Map<string, string>;
}> {
  const testRows = await db
    .select()
    .from(schema.tests)
    .where(eq(schema.tests.id, testId));
  const test = testRows[0];
  if (!test) {
    throw new Error("测评不存在");
  }

  const existingVersions = await db
    .select()
    .from(schema.testVersions)
    .where(eq(schema.testVersions.testId, testId))
    .orderBy(desc(schema.testVersions.versionNumber));

  const latestVersion = existingVersions[0];
  const sourceVersion =
    existingVersions.find((v) => v.id === test.activeVersionId) ?? latestVersion;
  if (!sourceVersion) {
    throw new Error("未找到可克隆的测评版本");
  }

  const newVersionNumber = (latestVersion?.versionNumber ?? 0) + 1;
  const newVersionId = `ver_${test.slug}_v${newVersionNumber}_${randomUUID().slice(0, 6)}`;

  await db.insert(schema.testVersions).values({
    id: newVersionId,
    testId,
    versionNumber: newVersionNumber,
    changelog,
    scoringConfig: overrideScoringConfig ?? sourceVersion.scoringConfig,
    isPublished: true,
    createdBy: actor.email,
  });

  // 复制维度定义
  const oldDims = await db
    .select()
    .from(schema.testDimensions)
    .where(eq(schema.testDimensions.versionId, sourceVersion.id))
    .orderBy(asc(schema.testDimensions.sortOrder));

  for (const dim of oldDims) {
    await db.insert(schema.testDimensions).values({
      id: `dim_${newVersionId}_${dim.code}`,
      versionId: newVersionId,
      code: dim.code,
      name: dim.name,
      shortName: dim.shortName,
      description: dim.description,
      interpretationLow: dim.interpretationLow,
      interpretationMid: dim.interpretationMid,
      interpretationHigh: dim.interpretationHigh,
      poleLeft: dim.poleLeft,
      poleRight: dim.poleRight,
      sortOrder: dim.sortOrder,
    });
  }

  // 复制题目与选项，同时建立旧题 ID -> 新题 ID 映射
  const oldQuestions = await db
    .select()
    .from(schema.questions)
    .where(eq(schema.questions.versionId, sourceVersion.id))
    .orderBy(asc(schema.questions.sortOrder));

  const oldQIds = oldQuestions.map((q) => q.id);
  const oldOptions =
    oldQIds.length > 0
      ? await db
          .select()
          .from(schema.questionOptions)
          .where(inArray(schema.questionOptions.questionId, oldQIds))
          .orderBy(asc(schema.questionOptions.sortOrder))
      : [];

  const optsByOldQ = new Map<string, typeof oldOptions>();
  for (const opt of oldOptions) {
    const list = optsByOldQ.get(opt.questionId) ?? [];
    list.push(opt);
    optsByOldQ.set(opt.questionId, list);
  }

  const questionIdMap = new Map<string, string>();
  for (const q of oldQuestions) {
    const newQId = `q_${randomUUID()}`;
    questionIdMap.set(q.id, newQId);

    await db.insert(schema.questions).values({
      id: newQId,
      versionId: newVersionId,
      dimensionCode: q.dimensionCode,
      secondaryDimensionCode: q.secondaryDimensionCode,
      questionType: q.questionType,
      assessmentMode: q.assessmentMode,
      prompt: q.prompt,
      stimulus: q.stimulus,
      difficulty: q.difficulty,
      reverseScored: q.reverseScored,
      timeLimitSec: q.timeLimitSec,
      theoreticalNote: q.theoreticalNote,
      explanation: q.explanation,
      weight: q.weight,
      sortOrder: q.sortOrder,
    });

    const qOpts = optsByOldQ.get(q.id) ?? [];
    for (const opt of qOpts) {
      await db.insert(schema.questionOptions).values({
        id: `opt_${randomUUID()}`,
        questionId: newQId,
        label: opt.label,
        text: opt.text,
        value: opt.value,
        pole: opt.pole,
        isCorrect: opt.isCorrect,
        sortOrder: opt.sortOrder,
      });
    }
  }

  await db
    .update(schema.tests)
    .set({
      activeVersionId: newVersionId,
      updatedAt: new Date(),
    })
    .where(eq(schema.tests.id, testId));

  return { newVersionId, newVersionNumber, questionIdMap };
}
