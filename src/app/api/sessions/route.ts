import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import {
  ensureAnonId,
  getActorIdentity,
  getCurrentUser,
} from "@/lib/auth";
import {
  getSanitizedQuestionsForVersion,
  getTestDetailBySlug,
} from "@/lib/queries";

const createSessionSchema = z.object({
  testSlug: z.string().min(1),
  acceptedPrivacy: z.boolean().optional(),
  confirmedAgeOrGuardian: z.boolean().optional(),
  isUnder14: z.boolean().optional(),
  guardianConsentConfirmed: z.boolean().optional(),
  resumeExisting: z.boolean().optional(),
  forceNew: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = createSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "请求参数格式有误" }, { status: 400 });
    }

    const input = parsed.data;
    const db = await getDb();
    const detail = await getTestDetailBySlug(db, input.testSlug);
    if (!detail || !detail.activeVersion) {
      return NextResponse.json({ error: "测评不存在或尚未发布" }, { status: 404 });
    }

    const user = await getCurrentUser();
    const anonId = await ensureAnonId();
    const actor = { user, anonId };

    // 如果请求断点恢复或重新加载进行中的会话
    if (!input.forceNew) {
      const existingCond = user
        ? eq(schema.testSessions.userId, user.id)
        : eq(schema.testSessions.anonId, anonId);

      const existingSessions = await db
        .select()
        .from(schema.testSessions)
        .where(
          and(
            eq(schema.testSessions.testId, detail.test.id),
            eq(schema.testSessions.versionId, detail.activeVersion.id),
            eq(schema.testSessions.status, "in_progress"),
            existingCond
          )
        )
        .orderBy(desc(schema.testSessions.startedAt));

      const existing = existingSessions[0];
      if (existing && (input.resumeExisting || input.acceptedPrivacy)) {
        const [questions, savedAnswers] = await Promise.all([
          getSanitizedQuestionsForVersion(db, existing.versionId, existing.id),
          db
            .select({
              questionId: schema.userAnswers.questionId,
              selectedOptionId: schema.userAnswers.selectedOptionId,
              numericValue: schema.userAnswers.numericValue,
              reactionTimeMs: schema.userAnswers.reactionTimeMs,
            })
            .from(schema.userAnswers)
            .where(eq(schema.userAnswers.sessionId, existing.id)),
        ]);

        return NextResponse.json({
          resumed: true,
          session: existing,
          test: detail.test,
          version: detail.activeVersion,
          dimensions: detail.dimensions,
          questions,
          answers: savedAnswers,
        });
      }
    }

    // 极简知情同意留痕（前台一键直达开测，后端依然完整记录合规协议版本）
    const sessionId = `sess_${randomUUID()}`;
    const [newSession] = await db
      .insert(schema.testSessions)
      .values({
        id: sessionId,
        testId: detail.test.id,
        versionId: detail.activeVersion.id,
        userId: actor.user?.id ?? null,
        anonId,
        status: "in_progress",
        currentIndex: 0,
        elapsedSec: 0,
      })
      .returning();

    await db.insert(schema.consentRecords).values({
      id: `consent_${randomUUID()}`,
      sessionId,
      userId: actor.user?.id ?? null,
      anonId,
      testId: detail.test.id,
      policyVersion: "pipl-2026-v2",
      acceptedPrivacy: input.acceptedPrivacy ?? true,
      confirmedAgeOrGuardian: input.confirmedAgeOrGuardian ?? true,
      isUnder14: Boolean(input.isUnder14),
      guardianConsentConfirmed: Boolean(input.guardianConsentConfirmed),
    });

    const questions = await getSanitizedQuestionsForVersion(
      db,
      detail.activeVersion.id,
      sessionId
    );

    return NextResponse.json(
      {
        resumed: false,
        session: newSession,
        test: detail.test,
        version: detail.activeVersion,
        dimensions: detail.dimensions,
        questions,
        answers: [],
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "创建测评会话失败" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const testSlug = url.searchParams.get("testSlug");
    if (!testSlug) {
      return NextResponse.json({ error: "缺少 testSlug 参数" }, { status: 400 });
    }
    const db = await getDb();
    const detail = await getTestDetailBySlug(db, testSlug);
    if (!detail || !detail.activeVersion) {
      return NextResponse.json({ error: "测评不存在" }, { status: 404 });
    }
    const actor = await getActorIdentity();
    if (!actor.user && !actor.anonId) {
      return NextResponse.json({ session: null });
    }
    const cond = actor.user
      ? eq(schema.testSessions.userId, actor.user.id)
      : eq(schema.testSessions.anonId, actor.anonId!);

    const sessions = await db
      .select()
      .from(schema.testSessions)
      .where(
        and(
          eq(schema.testSessions.testId, detail.test.id),
          eq(schema.testSessions.versionId, detail.activeVersion.id),
          eq(schema.testSessions.status, "in_progress"),
          cond
        )
      )
      .orderBy(desc(schema.testSessions.startedAt));

    const active = sessions[0];
    if (!active) {
      return NextResponse.json({ session: null });
    }

    const [questions, savedAnswers] = await Promise.all([
      getSanitizedQuestionsForVersion(db, active.versionId),
      db
        .select({
          questionId: schema.userAnswers.questionId,
          selectedOptionId: schema.userAnswers.selectedOptionId,
          numericValue: schema.userAnswers.numericValue,
          reactionTimeMs: schema.userAnswers.reactionTimeMs,
        })
        .from(schema.userAnswers)
        .where(eq(schema.userAnswers.sessionId, active.id)),
    ]);

    return NextResponse.json({
      session: active,
      test: detail.test,
      version: detail.activeVersion,
      dimensions: detail.dimensions,
      questions,
      answers: savedAnswers,
    });
  } catch {
    return NextResponse.json(
      { error: "读取会话草稿失败" },
      { status: 500 }
    );
  }
}
