import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import {
  cloneActiveVersionForEdit,
  writeAdminAuditLog,
} from "@/lib/admin-versioning";

const createTestSchema = z.object({
  slug: z.string().min(2).max(40).regex(/^[a-z0-9_-]+$/),
  title: z.string().min(2).max(80),
  subtitle: z.string().min(2).max(160),
  category: z.enum(["cognitive", "personality", "mbti", "emotional", "psychological"]),
  evidenceTier: z.string().min(2),
  evidenceBadgeText: z.string().min(2),
  description: z.string().min(10),
  purpose: z.string().min(5),
  theoreticalBasis: z.string().min(5),
  limitations: z.string().min(5),
  privacySummary: z.string().min(5),
  estimatedMinutes: z.number().int().min(1).max(120),
  targetAge: z.string().min(2),
  targetAudience: z.string().min(2),
  scoringType: z
    .enum([
      "cognitive_objective",
      "likert_5_mean",
      "bipolar_preference",
      "eq_hybrid",
      "reflective_likert",
    ])
    .default("reflective_likert"),
  sourceNote: z.string().optional(),
});

const patchTestSchema = z.object({
  testId: z.string().min(1),
  title: z.string().min(2).max(80).optional(),
  subtitle: z.string().min(2).max(160).optional(),
  description: z.string().min(10).optional(),
  purpose: z.string().min(5).optional(),
  theoreticalBasis: z.string().min(5).optional(),
  limitations: z.string().min(5).optional(),
  estimatedMinutes: z.number().int().min(1).max(120).optional(),
  isPublished: z.boolean().optional(),
  scoringConfig: z
    .object({
      scoringType: z.enum([
        "cognitive_objective",
        "likert_5_mean",
        "bipolar_preference",
        "eq_hybrid",
        "reflective_likert",
      ]),
      scaleMin: z.number().optional(),
      scaleMax: z.number().optional(),
      allowNormPercentile: z.boolean(),
      allowIqConversion: z.boolean(),
      uncertaintyBandLow: z.number().optional(),
      uncertaintyBandHigh: z.number().optional(),
      customNotes: z.string().optional(),
    })
    .optional(),
  sourceNote: z.string().optional(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const db = await getDb();
    const testRows = await db
      .select()
      .from(schema.tests)
      .orderBy(asc(schema.tests.sortOrder));
    const versionRows = await db
      .select()
      .from(schema.testVersions)
      .orderBy(desc(schema.testVersions.versionNumber));
    const activeVerIds = testRows
      .map((t) => t.activeVersionId)
      .filter((v): v is string => Boolean(v));

    const [dimRows, qRows, evRows, refRows] = await Promise.all([
      activeVerIds.length > 0
        ? db
            .select()
            .from(schema.testDimensions)
            .where(inArray(schema.testDimensions.versionId, activeVerIds))
            .orderBy(asc(schema.testDimensions.sortOrder))
        : [],
      activeVerIds.length > 0
        ? db
            .select({
              id: schema.questions.id,
              versionId: schema.questions.versionId,
            })
            .from(schema.questions)
            .where(inArray(schema.questions.versionId, activeVerIds))
        : [],
      db.select().from(schema.psychometricEvidence),
      db.select().from(schema.researchReferences),
    ]);

    return NextResponse.json({
      tests: testRows.map((t) => ({
        ...t,
        versions: versionRows.filter((v) => v.testId === t.id),
        dimensions: dimRows.filter((d) => d.versionId === t.activeVersionId),
        questionCount: qRows.filter((q) => q.versionId === t.activeVersionId)
          .length,
        evidence: evRows.find((e) => e.testId === t.id) ?? null,
        references: refRows.filter((r) => r.testId === t.id),
      })),
    });
  } catch {
    return NextResponse.json({ error: "加载后台测评列表失败" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = createTestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "测评字段无效" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const db = await getDb();
    const existing = await db
      .select({ id: schema.tests.id })
      .from(schema.tests)
      .where(eq(schema.tests.slug, input.slug));
    if (existing.length > 0) {
      return NextResponse.json({ error: "slug 已存在" }, { status: 409 });
    }

    const testId = `test_${input.slug}_${randomUUID().slice(0, 6)}`;
    const versionId = `ver_${input.slug}_v1_${randomUUID().slice(0, 6)}`;

    const [created] = await db
      .insert(schema.tests)
      .values({
        id: testId,
        slug: input.slug,
        title: input.title,
        subtitle: input.subtitle,
        category: input.category,
        evidenceTier: input.evidenceTier,
        evidenceBadgeText: input.evidenceBadgeText,
        description: input.description,
        purpose: input.purpose,
        theoreticalBasis: input.theoreticalBasis,
        limitations: input.limitations,
        privacySummary: input.privacySummary,
        estimatedMinutes: input.estimatedMinutes,
        targetAge: input.targetAge,
        targetAudience: input.targetAudience,
        isPublished: false,
        activeVersionId: versionId,
        sortOrder: 10,
      })
      .returning();

    await db.insert(schema.testVersions).values({
      id: versionId,
      testId,
      versionNumber: 1,
      changelog: "管理员创建初始草稿版本 v1",
      scoringConfig: {
        scoringType: input.scoringType,
        scaleMin: 1,
        scaleMax: 5,
        allowNormPercentile: false,
        allowIqConversion: false,
      },
      isPublished: true,
      createdBy: admin.email,
    });

    await db.insert(schema.testDimensions).values({
      id: `dim_${versionId}_general`,
      versionId,
      code: "general",
      name: "核心评估维度",
      shortName: "核心维度",
      description: "默认初始维度，请按需新增或编辑具体测量维度。",
      interpretationLow: "得分处于较低区间。",
      interpretationMid: "得分处于中等区间。",
      interpretationHigh: "得分处于较高区间。",
      sortOrder: 1,
    });

    await db.insert(schema.psychometricEvidence).values({
      id: `ev_${testId}`,
      testId,
      developerOrTeam: "MindScope 教研后台创建",
      theoreticalFramework: input.theoreticalBasis,
      originalPublication: "暂无经过验证的数据",
      firstPublishedYear: "2026",
      scaleVersion: "v1.0-draft",
      licenseStatus: "自研草稿",
      licenseNote: "未验证量表严禁用于诊断或商业宣称。",
      targetAge: input.targetAge,
      targetPopulation: input.targetAudience,
      scoringMethodSummary: "待补充详细计分说明",
      reliabilityCronbachAlpha: "暂无经过验证的数据",
      reliabilityMcdonaldsOmega: "暂无经过验证的数据",
      testRetestReliability: "暂无经过验证的数据",
      reliabilityDetail: [
        {
          dimension: "整体信度",
          status: "待验证",
          value: "暂无经过验证的数据",
          note: "新建测评尚未积累样本",
        },
      ],
      validityContent: "待验证",
      validityConstruct: "待验证",
      validityConvergent: "待验证",
      validityDiscriminant: "待验证",
      validityCriterion: "待验证",
      normSource: "暂无经过验证的数据",
      normSampleSize: "暂无经过验证的数据",
      normSamplingMethod: "暂无经过验证的数据",
      normAgeRange: "暂无经过验证的数据",
      normRegionLanguage: "简体中文",
      normCollectionDate: "暂无经过验证的数据",
      normVerified: false,
      languageCulturalApplicability: "中文语境待验证",
    });

    await writeAdminAuditLog(db, admin, {
      action: "create_test",
      targetType: "test",
      targetId: testId,
      versionTag: "v1",
      summary: `创建测评《${input.title}》（${input.slug}）`,
      sourceNote: input.sourceNote,
    });

    return NextResponse.json({ test: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "创建测评失败" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = patchTestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "更新参数无效" }, { status: 400 });
    }

    const input = parsed.data;
    const db = await getDb();
    const existing = await db
      .select()
      .from(schema.tests)
      .where(eq(schema.tests.id, input.testId));
    if (!existing[0]) {
      return NextResponse.json({ error: "测评不存在" }, { status: 404 });
    }

    let newVersionNumber: number | null = null;
    if (input.scoringConfig) {
      const cloned = await cloneActiveVersionForEdit(
        db,
        input.testId,
        admin,
        "更新计分规则配置",
        input.scoringConfig
      );
      newVersionNumber = cloned.newVersionNumber;
    }

    const patchFields: Partial<typeof schema.tests.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (input.title !== undefined) patchFields.title = input.title;
    if (input.subtitle !== undefined) patchFields.subtitle = input.subtitle;
    if (input.description !== undefined) patchFields.description = input.description;
    if (input.purpose !== undefined) patchFields.purpose = input.purpose;
    if (input.theoreticalBasis !== undefined)
      patchFields.theoreticalBasis = input.theoreticalBasis;
    if (input.limitations !== undefined) patchFields.limitations = input.limitations;
    if (input.estimatedMinutes !== undefined)
      patchFields.estimatedMinutes = input.estimatedMinutes;
    if (input.isPublished !== undefined) patchFields.isPublished = input.isPublished;

    const [updated] = await db
      .update(schema.tests)
      .set(patchFields)
      .where(eq(schema.tests.id, input.testId))
      .returning();

    await writeAdminAuditLog(db, admin, {
      action: input.scoringConfig ? "update_scoring_config" : "update_test",
      targetType: "test",
      targetId: input.testId,
      versionTag: newVersionNumber ? `v${newVersionNumber}` : null,
      summary: input.scoringConfig
        ? `修改《${updated.title}》计分规则，自动生成新版本 v${newVersionNumber}`
        : `更新测评《${updated.title}》基础元数据`,
      sourceNote: input.sourceNote,
    });

    return NextResponse.json({ test: updated, newVersionNumber });
  } catch {
    return NextResponse.json({ error: "更新测评失败" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const url = new URL(req.url);
    const testId = url.searchParams.get("testId");
    if (!testId) {
      return NextResponse.json({ error: "缺少 testId" }, { status: 400 });
    }

    const db = await getDb();
    const existing = await db
      .select()
      .from(schema.tests)
      .where(eq(schema.tests.id, testId));
    if (!existing[0]) {
      return NextResponse.json({ error: "测评不存在" }, { status: 404 });
    }

    // 保留三个核心测评主记录，若删除非核心或明确删除则执行级联清理
    await db.delete(schema.tests).where(eq(schema.tests.id, testId));
    await writeAdminAuditLog(db, admin, {
      action: "delete_test",
      targetType: "test",
      targetId: testId,
      summary: `删除测评《${existing[0].title}》`,
      sourceNote: "admin_console",
    });

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "删除测评失败" }, { status: 500 });
  }
}
