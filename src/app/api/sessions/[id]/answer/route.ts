import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { canAccessRecord, getActorIdentity } from "@/lib/auth";

const answerPayloadSchema = z.object({
  questionId: z.string().min(1),
  selectedOptionId: z.string().min(1),
  numericValue: z.number().optional().nullable(),
  reactionTimeMs: z.number().int().min(0).max(600_000).optional().nullable(),
  currentIndex: z.number().int().min(0).optional(),
  elapsedSec: z.number().int().min(0).max(86_400).optional(),
});

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = answerPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "答题参数无效" }, { status: 400 });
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
      return NextResponse.json({ error: "无权操作该会话" }, { status: 403 });
    }
    if (session.status !== "in_progress") {
      return NextResponse.json({ error: "测评已完成，不可修改答案" }, { status: 409 });
    }

    const input = parsed.data;
    const validQuestion = await db
      .select({ id: schema.questions.id })
      .from(schema.questions)
      .where(
        and(
          eq(schema.questions.id, input.questionId),
          eq(schema.questions.versionId, session.versionId)
        )
      );
    if (validQuestion.length === 0) {
      return NextResponse.json({ error: "题目不属于当前测评版本" }, { status: 400 });
    }

    const validOption = await db
      .select({ id: schema.questionOptions.id, value: schema.questionOptions.value })
      .from(schema.questionOptions)
      .where(
        and(
          eq(schema.questionOptions.id, input.selectedOptionId),
          eq(schema.questionOptions.questionId, input.questionId)
        )
      );
    if (validOption.length === 0) {
      return NextResponse.json({ error: "选项与题目不匹配" }, { status: 400 });
    }

    await db
      .insert(schema.userAnswers)
      .values({
        id: `ans_${randomUUID()}`,
        sessionId,
        questionId: input.questionId,
        selectedOptionId: input.selectedOptionId,
        numericValue: input.numericValue ?? validOption[0].value,
        reactionTimeMs: input.reactionTimeMs ?? null,
      })
      .onConflictDoUpdate({
        target: [schema.userAnswers.sessionId, schema.userAnswers.questionId],
        set: {
          selectedOptionId: input.selectedOptionId,
          numericValue: input.numericValue ?? validOption[0].value,
          reactionTimeMs: input.reactionTimeMs ?? null,
          answeredAt: new Date(),
        },
      });

    await db
      .update(schema.testSessions)
      .set({
        currentIndex:
          typeof input.currentIndex === "number"
            ? input.currentIndex
            : session.currentIndex,
        elapsedSec:
          typeof input.elapsedSec === "number"
            ? Math.max(session.elapsedSec, input.elapsedSec)
            : session.elapsedSec,
      })
      .where(eq(schema.testSessions.id, sessionId));

    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json(
      { error: "保存作答进度失败" },
      { status: 500 }
    );
  }
}
