import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import {
  cloneActiveVersionForEdit,
  writeAdminAuditLog,
} from "@/lib/admin-versioning";

const optionInputSchema = z.object({
  label: z.string().min(1),
  text: z.string().min(1),
  value: z.number(),
  pole: z.string().optional().nullable(),
  isCorrect: z.boolean().default(false),
});

const createQuestionSchema = z.object({
  testId: z.string().min(1),
  dimensionCode: z.string().min(1),
  questionType: z.enum([
    "cognitive_mcq",
    "likert_5",
    "situational_choice",
    "single_choice",
    "memory_sequence",
  ]),
  assessmentMode: z.enum([
    "objective_task",
    "self_report",
    "situational_preference",
  ]),
  prompt: z.string().min(4),
  difficulty: z.enum(["basic", "medium", "hard"]).optional().nullable(),
  reverseScored: z.boolean().default(false),
  timeLimitSec: z.number().int().min(1).max(120).optional().nullable(),
  theoreticalNote: z.string().optional().nullable(),
  explanation: z.string().optional().nullable(),
  weight: z.number().min(0.1).max(10).default(1),
  options: z.array(optionInputSchema).min(2),
  sourceNote: z.string().optional(),
});

const patchQuestionSchema = z.object({
  testId: z.string().min(1),
  questionId: z.string().min(1),
  dimensionCode: z.string().min(1).optional(),
  prompt: z.string().min(4).optional(),
  difficulty: z.enum(["basic", "medium", "hard"]).optional().nullable(),
  reverseScored: z.boolean().optional(),
  weight: z.number().min(0.1).max(10).optional(),
  theoreticalNote: z.string().optional().nullable(),
  explanation: z.string().optional().nullable(),
  options: z.array(optionInputSchema).min(2).optional(),
  sourceNote: z.string().optional(),
});

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const url = new URL(req.url);
    const testId = url.searchParams.get("testId");
    if (!testId) {
      return NextResponse.json({ error: "缺少 testId 参数" }, { status: 400 });
    }

    const db = await getDb();
    const testRows = await db
      .select()
      .from(schema.tests)
      .where(eq(schema.tests.id, testId));
    const test = testRows[0];
    if (!test || !test.activeVersionId) {
      return NextResponse.json({ error: "测评或版本不存在" }, { status: 404 });
    }

    const qRows = await db
      .select()
      .from(schema.questions)
      .where(eq(schema.questions.versionId, test.activeVersionId))
      .orderBy(asc(schema.questions.sortOrder));

    const qIds = qRows.map((q) => q.id);
    const optRows =
      qIds.length > 0
        ? await db
            .select()
            .from(schema.questionOptions)
            .where(inArray(schema.questionOptions.questionId, qIds))
            .orderBy(asc(schema.questionOptions.sortOrder))
        : [];

    const optsByQ = new Map<string, typeof optRows>();
    for (const o of optRows) {
      const list = optsByQ.get(o.questionId) ?? [];
      list.push(o);
      optsByQ.set(o.questionId, list);
    }

    const versionRows = await db
      .select()
      .from(schema.testVersions)
      .where(eq(schema.testVersions.id, test.activeVersionId));

    return NextResponse.json({
      activeVersion: versionRows[0] ?? null,
      questions: qRows.map((q) => ({
        ...q,
        options: optsByQ.get(q.id) ?? [],
      })),
    });
  } catch {
    return NextResponse.json({ error: "获取题库失败" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = createQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "题目参数无效" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const db = await getDb();

    const cloned = await cloneActiveVersionForEdit(
      db,
      input.testId,
      admin,
      `新增题目（维度：${input.dimensionCode}）`
    );

    const existingCount = await db
      .select({ id: schema.questions.id })
      .from(schema.questions)
      .where(eq(schema.questions.versionId, cloned.newVersionId));

    const newQuestionId = `q_${randomUUID()}`;
    const [inserted] = await db
      .insert(schema.questions)
      .values({
        id: newQuestionId,
        versionId: cloned.newVersionId,
        dimensionCode: input.dimensionCode,
        questionType: input.questionType,
        assessmentMode: input.assessmentMode,
        prompt: input.prompt,
        difficulty: input.difficulty ?? null,
        reverseScored: input.reverseScored,
        timeLimitSec: input.timeLimitSec ?? null,
        theoreticalNote: input.theoreticalNote ?? null,
        explanation: input.explanation ?? null,
        weight: input.weight,
        sortOrder: existingCount.length + 1,
      })
      .returning();

    for (let i = 0; i < input.options.length; i++) {
      const o = input.options[i];
      await db.insert(schema.questionOptions).values({
        id: `opt_${randomUUID()}`,
        questionId: newQuestionId,
        label: o.label,
        text: o.text,
        value: o.value,
        pole: o.pole ?? null,
        isCorrect: o.isCorrect,
        sortOrder: i + 1,
      });
    }

    await writeAdminAuditLog(db, admin, {
      action: "add_question",
      targetType: "question",
      targetId: newQuestionId,
      versionTag: `v${cloned.newVersionNumber}`,
      summary: `新增题目并发布版本 v${cloned.newVersionNumber}`,
      sourceNote: input.sourceNote,
    });

    return NextResponse.json(
      {
        question: inserted,
        newVersionNumber: cloned.newVersionNumber,
        newVersionId: cloned.newVersionId,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "新增题目失败" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = patchQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "更新参数无效" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const db = await getDb();

    const cloned = await cloneActiveVersionForEdit(
      db,
      input.testId,
      admin,
      `编辑题目（原题ID：${input.questionId}）`
    );

    const targetQuestionId = cloned.questionIdMap.get(input.questionId);
    if (!targetQuestionId) {
      return NextResponse.json(
        { error: "未在当前版本中找到对应题目" },
        { status: 404 }
      );
    }

    const patchQ: Partial<typeof schema.questions.$inferInsert> = {};
    if (input.dimensionCode !== undefined)
      patchQ.dimensionCode = input.dimensionCode;
    if (input.prompt !== undefined) patchQ.prompt = input.prompt;
    if (input.difficulty !== undefined) patchQ.difficulty = input.difficulty;
    if (input.reverseScored !== undefined)
      patchQ.reverseScored = input.reverseScored;
    if (input.weight !== undefined) patchQ.weight = input.weight;
    if (input.theoreticalNote !== undefined)
      patchQ.theoreticalNote = input.theoreticalNote;
    if (input.explanation !== undefined) patchQ.explanation = input.explanation;

    if (Object.keys(patchQ).length > 0) {
      await db
        .update(schema.questions)
        .set(patchQ)
        .where(eq(schema.questions.id, targetQuestionId));
    }

    if (input.options) {
      await db
        .delete(schema.questionOptions)
        .where(eq(schema.questionOptions.questionId, targetQuestionId));
      for (let i = 0; i < input.options.length; i++) {
        const o = input.options[i];
        await db.insert(schema.questionOptions).values({
          id: `opt_${randomUUID()}`,
          questionId: targetQuestionId,
          label: o.label,
          text: o.text,
          value: o.value,
          pole: o.pole ?? null,
          isCorrect: o.isCorrect,
          sortOrder: i + 1,
        });
      }
    }

    await writeAdminAuditLog(db, admin, {
      action: "update_question",
      targetType: "question",
      targetId: targetQuestionId,
      versionTag: `v${cloned.newVersionNumber}`,
      summary: `修改题目内容或计分参数，自动递增版本至 v${cloned.newVersionNumber}`,
      sourceNote: input.sourceNote,
    });

    return NextResponse.json({
      updatedQuestionId: targetQuestionId,
      newVersionNumber: cloned.newVersionNumber,
      newVersionId: cloned.newVersionId,
    });
  } catch {
    return NextResponse.json({ error: "编辑题目失败" }, { status: 500 });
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
    const questionId = url.searchParams.get("questionId");
    if (!testId || !questionId) {
      return NextResponse.json({ error: "缺少 testId 或 questionId" }, { status: 400 });
    }

    const db = await getDb();
    const cloned = await cloneActiveVersionForEdit(
      db,
      testId,
      admin,
      `移除题目（原题ID：${questionId}）`
    );

    const targetQuestionId = cloned.questionIdMap.get(questionId);
    if (!targetQuestionId) {
      return NextResponse.json({ error: "未在当前版本找到该题目" }, { status: 404 });
    }

    await db
      .delete(schema.questions)
      .where(eq(schema.questions.id, targetQuestionId));

    await writeAdminAuditLog(db, admin, {
      action: "delete_question",
      targetType: "question",
      targetId: targetQuestionId,
      versionTag: `v${cloned.newVersionNumber}`,
      summary: `从题库移除 1 道题目，生成新版本 v${cloned.newVersionNumber}`,
      sourceNote: "admin_console",
    });

    return NextResponse.json({
      deleted: true,
      newVersionNumber: cloned.newVersionNumber,
      newVersionId: cloned.newVersionId,
    });
  } catch {
    return NextResponse.json({ error: "删除题目失败" }, { status: 500 });
  }
}
