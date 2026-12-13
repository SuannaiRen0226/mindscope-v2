import { count, desc, eq } from "drizzle-orm";
import type { AppDatabase } from "./index";
import * as schema from "./schema";
import { SEED_TESTS } from "@/data/tests";
import type { SeedTestDefinition } from "@/data/tests/types";
import { hashPassword } from "@/lib/password";

async function insertVersionPayload(
  db: AppDatabase,
  testId: string,
  def: SeedTestDefinition,
  versionNumber: number,
  changelog: string
): Promise<string> {
  const versionId = `ver_${def.slug}_v${versionNumber}`;

  await db
    .insert(schema.testVersions)
    .values({
      id: versionId,
      testId,
      versionNumber,
      changelog,
      scoringConfig: def.scoringConfig,
      isPublished: true,
      createdBy: "system_seed",
    })
    .onConflictDoNothing();

  const dimRows = def.dimensions.map((dim, dIdx) => ({
    id: `dim_${def.slug}_v${versionNumber}_${dim.code}`,
    versionId,
    code: dim.code,
    name: dim.name,
    shortName: dim.shortName,
    description: dim.description,
    interpretationLow: dim.interpretationLow,
    interpretationMid: dim.interpretationMid,
    interpretationHigh: dim.interpretationHigh,
    poleLeft: dim.poleLeft ?? null,
    poleRight: dim.poleRight ?? null,
    sortOrder: dIdx + 1,
  }));
  if (dimRows.length > 0) {
    await db
      .insert(schema.testDimensions)
      .values(dimRows)
      .onConflictDoNothing();
  }

  const questionRows: Array<typeof schema.questions.$inferInsert> = [];
  const optionRows: Array<typeof schema.questionOptions.$inferInsert> = [];

  for (let qIdx = 0; qIdx < def.questions.length; qIdx++) {
    const q = def.questions[qIdx];
    const qNum = String(qIdx + 1).padStart(2, "0");
    const questionId = `q_${def.slug}_v${versionNumber}_${qNum}`;

    questionRows.push({
      id: questionId,
      versionId,
      dimensionCode: q.dimensionCode,
      secondaryDimensionCode: q.secondaryDimensionCode ?? null,
      questionType: q.questionType,
      assessmentMode: q.assessmentMode,
      prompt: q.prompt,
      stimulus: q.stimulus ?? null,
      difficulty: q.difficulty ?? null,
      reverseScored: q.reverseScored ?? false,
      timeLimitSec: q.timeLimitSec ?? null,
      theoreticalNote: q.theoreticalNote ?? null,
      explanation: q.explanation ?? null,
      weight: q.weight ?? 1,
      sortOrder: qIdx + 1,
    });

    for (let oIdx = 0; oIdx < q.options.length; oIdx++) {
      const opt = q.options[oIdx];
      optionRows.push({
        id: `opt_${def.slug}_v${versionNumber}_${qNum}_${opt.label}`,
        questionId,
        label: opt.label,
        text: opt.text,
        value: opt.value,
        pole: opt.pole ?? null,
        isCorrect: opt.isCorrect ?? false,
        sortOrder: oIdx + 1,
      });
    }
  }

  if (questionRows.length > 0) {
    await db
      .insert(schema.questions)
      .values(questionRows)
      .onConflictDoNothing();
  }

  const OPTION_BATCH_SIZE = 150;
  for (let i = 0; i < optionRows.length; i += OPTION_BATCH_SIZE) {
    await db
      .insert(schema.questionOptions)
      .values(optionRows.slice(i, i + OPTION_BATCH_SIZE))
      .onConflictDoNothing();
  }

  return versionId;
}

export async function seedDatabase(db: AppDatabase): Promise<{
  seededTests: number;
  seededQuestions: number;
  adminEmail: string;
}> {
  const adminEmail =
    process.env.ADMIN_EMAIL?.trim() || "admin@mindscope.local";
  const adminPassword =
    process.env.ADMIN_PASSWORD?.trim() || "MindScopeAdmin2026!";

  // 1. 幂等创建管理员演示账号
  const existingAdmins = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, adminEmail));

  let adminId = existingAdmins[0]?.id;
  if (!adminId) {
    adminId = "user_admin_default";
    await db
      .insert(schema.users)
      .values({
        id: adminId,
        email: adminEmail,
        passwordHash: hashPassword(adminPassword),
        displayName: "MindScope 教研管理员",
        role: "admin",
        privacySettings: {
          allowAnonymizedStats: false,
          retentionMode: "standard",
        },
      })
      .onConflictDoNothing();
  }

  let seededTests = 0;
  let seededQuestions = 0;

  // 2. 幂等写入全部核心测评，并在既有的 system_seed 测评题量扩充时无损递增版本（保护历史报告）
  for (const def of SEED_TESTS) {
    const existingTest = await db
      .select()
      .from(schema.tests)
      .where(eq(schema.tests.slug, def.slug));

    if (existingTest.length > 0) {
      const current = existingTest[0];
      const versions = await db
        .select()
        .from(schema.testVersions)
        .where(eq(schema.testVersions.testId, current.id))
        .orderBy(desc(schema.testVersions.versionNumber));

      const latestVer = versions[0];
      if (latestVer && latestVer.createdBy === "system_seed") {
        const [{ value: currentQCount }] = await db
          .select({ value: count() })
          .from(schema.questions)
          .where(eq(schema.questions.versionId, latestVer.id));

        if (Number(currentQCount) !== def.questions.length) {
          const nextVer = latestVer.versionNumber + 1;
          const nextVerId = await insertVersionPayload(
            db,
            current.id,
            def,
            nextVer,
            `系统无损增量升级至 v${nextVer}（题库扩充为 ${def.dimensions.length} 个维度、${def.questions.length} 道题目，保留历史 v${latestVer.versionNumber} 作答记录）`
          );

          await db
            .update(schema.tests)
            .set({
              activeVersionId: nextVerId,
              title: def.title,
              subtitle: def.subtitle,
              category: def.category,
              description: def.description,
              purpose: def.purpose,
              theoreticalBasis: def.theoreticalBasis,
              limitations: def.limitations,
              privacySummary: def.privacySummary,
              estimatedMinutes: def.estimatedMinutes,
              targetAge: def.targetAge,
              targetAudience: def.targetAudience,
              sortOrder: def.sortOrder,
              updatedAt: new Date(),
            })
            .where(eq(schema.tests.id, current.id));

          await db
            .update(schema.psychometricEvidence)
            .set({
              scoringMethodSummary: def.evidence.scoringMethodSummary,
              reliabilityDetail: def.evidence.reliabilityDetail,
              targetAge: def.evidence.targetAge,
              updatedAt: new Date(),
            })
            .where(eq(schema.psychometricEvidence.testId, current.id));

          await db
            .insert(schema.adminAuditLogs)
            .values({
              id: `audit_seed_${def.slug}_v${nextVer}`,
              actorUserId: adminId,
              actorEmail: adminEmail,
              action: "seed_upgrade",
              targetType: "test",
              targetId: current.id,
              versionTag: `v${nextVer}`,
              summary: `系统自动升级测评《${def.title}》至 v${nextVer}（${Number(currentQCount)} 题 → ${def.questions.length} 题）`,
              sourceNote: "system_seed",
            })
            .onConflictDoNothing();

          seededTests += 1;
          seededQuestions += def.questions.length;
        }
      }
      continue;
    }

    const testId = `test_${def.slug}`;
    const versionId = `ver_${def.slug}_v1`;

    await db
      .insert(schema.tests)
      .values({
        id: testId,
        slug: def.slug,
        title: def.title,
        subtitle: def.subtitle,
        category: def.category,
        evidenceTier: def.evidenceTier,
        evidenceBadgeText: def.evidenceBadgeText,
        description: def.description,
        purpose: def.purpose,
        theoreticalBasis: def.theoreticalBasis,
        limitations: def.limitations,
        privacySummary: def.privacySummary,
        estimatedMinutes: def.estimatedMinutes,
        targetAge: def.targetAge,
        targetAudience: def.targetAudience,
        isPublished: true,
        activeVersionId: versionId,
        sortOrder: def.sortOrder,
      })
      .onConflictDoNothing();

    await insertVersionPayload(
      db,
      testId,
      def,
      1,
      `初始发布版本 v1（含 ${def.dimensions.length} 个维度、${def.questions.length} 道题目及完整心理测量学说明）`
    );

    await db
      .insert(schema.psychometricEvidence)
      .values({
        id: `ev_${def.slug}`,
        testId,
        ...def.evidence,
      })
      .onConflictDoNothing();

    for (let rIdx = 0; rIdx < def.references.length; rIdx++) {
      const ref = def.references[rIdx];
      await db
        .insert(schema.researchReferences)
        .values({
          id: `ref_${def.slug}_${String(rIdx + 1).padStart(2, "0")}`,
          testId,
          citation: ref.citation,
          authors: ref.authors,
          year: ref.year,
          title: ref.title,
          journalOrPublisher: ref.journalOrPublisher,
          doiOrUrl: ref.doiOrUrl ?? null,
          relevanceNote: ref.relevanceNote,
          verificationStatus: ref.verificationStatus,
        })
        .onConflictDoNothing();
    }

    await db
      .insert(schema.adminAuditLogs)
      .values({
        id: `audit_seed_${def.slug}_v1`,
        actorUserId: adminId,
        actorEmail: adminEmail,
        action: "seed_initialize",
        targetType: "test",
        targetId: testId,
        versionTag: "v1",
        summary: `系统初始化写入测评《${def.title}》（${def.questions.length} 题）`,
        sourceNote: "system_seed",
      })
      .onConflictDoNothing();

    seededTests += 1;
    seededQuestions += def.questions.length;
  }

  return { seededTests, seededQuestions, adminEmail };
}
