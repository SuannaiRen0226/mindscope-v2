import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { canAccessRecord, getActorIdentity } from "@/lib/auth";

const feedbackSchema = z.object({
  accuracyRating: z.number().int().min(1).max(5),
  lengthRating: z.enum(["too_short", "just_right", "too_long"]),
  experienceRating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional().nullable(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await context.params;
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
      return NextResponse.json({ error: "无权查看该反馈" }, { status: 403 });
    }

    const rows = await db
      .select()
      .from(schema.userFeedbacks)
      .where(eq(schema.userFeedbacks.sessionId, sessionId));
    return NextResponse.json({ feedback: rows[0] ?? null });
  } catch {
    return NextResponse.json({ error: "读取反馈失败" }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "反馈评分参数无效" }, { status: 400 });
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
      return NextResponse.json({ error: "无权提交该会话反馈" }, { status: 403 });
    }
    if (session.status !== "completed") {
      return NextResponse.json(
        { error: "请先完成并提交测评后再填写反馈" },
        { status: 400 }
      );
    }

    const tests = await db
      .select({ slug: schema.tests.slug })
      .from(schema.tests)
      .where(eq(schema.tests.id, session.testId));
    const testSlug = tests[0]?.slug ?? "unknown";
    const trimmedComment = parsed.data.comment?.trim() || null;

    const [saved] = await db
      .insert(schema.userFeedbacks)
      .values({
        id: `fb_${randomUUID()}`,
        sessionId,
        testSlug,
        userId: actor.user?.id ?? null,
        anonId: actor.anonId ?? null,
        accuracyRating: parsed.data.accuracyRating,
        lengthRating: parsed.data.lengthRating,
        experienceRating: parsed.data.experienceRating,
        comment: trimmedComment,
      })
      .onConflictDoUpdate({
        target: schema.userFeedbacks.sessionId,
        set: {
          accuracyRating: parsed.data.accuracyRating,
          lengthRating: parsed.data.lengthRating,
          experienceRating: parsed.data.experienceRating,
          comment: trimmedComment,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({ feedback: saved });
  } catch {
    return NextResponse.json({ error: "保存反馈失败" }, { status: 500 });
  }
}
