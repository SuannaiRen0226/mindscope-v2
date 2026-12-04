// MindScope V2.0 — /api/sessions/[id] : resume a session (GET) and save
// answers / elapsed time / memory timers (PATCH, breakpoint resume).
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { loadBank, publicQuestions } from "@/lib/bank";
import { jsonError, resolveGuestForRead } from "@/lib/api";

async function loadOwnedSession(id: string) {
  const guestId = await resolveGuestForRead();
  if (!guestId) return { error: jsonError(401, "访客会话已过期，请重新开始测评。") };
  const session = await db.assessmentSession.findUnique({
    where: { id },
    include: {
      testVersion: { include: { test: { select: { slug: true, name: true } } } },
      answers: { select: { questionId: true, selectedValue: true } },
      result: { select: { id: true } },
    },
  });
  if (!session) return { error: jsonError(404, "未找到该测评会话。") };
  if (session.guestSessionId !== guestId) {
    return { error: jsonError(403, "该会话不属于当前访客。") };
  }
  return { session, guestId };
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const owned = await loadOwnedSession(id);
  if ("error" in owned) return owned.error;
  const { session } = owned;
  const slug = session.testVersion.test.slug;
  const bank = await loadBank(slug);
  if (!bank) return jsonError(404, `未找到测评：${slug}`);
  const itemOrder = Array.isArray(session.itemOrderJson)
    ? (session.itemOrderJson as string[])
    : [];
  const questions = await db.question.findMany({
    where: { testVersionId: session.testVersionId },
    select: { id: true, questionCode: true, responseType: true },
  });
  const metaById = new Map(questions.map((q) => [q.id, q]));
  const answers: Record<string, string | number> = {};
  for (const a of session.answers) {
    const q = metaById.get(a.questionId);
    if (!q) continue;
    answers[q.questionCode] =
      q.responseType === "likert_5" ? Number(a.selectedValue) : a.selectedValue;
  }
  return NextResponse.json({
    session: {
      id: session.id,
      slug,
      testName: session.testVersion.test.name,
      formCode: session.formCode,
      status: session.status,
      total: itemOrder.length,
      answered: Object.keys(answers).length,
      activeElapsedSec: session.activeElapsedSec,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      resultId: session.result?.id ?? null,
    },
    questions: publicQuestions(bank, itemOrder, session.id),
    answers,
    memoryTimers:
      session.memoryTimersJson && typeof session.memoryTimersJson === "object"
        ? (session.memoryTimersJson as Record<string, number>)
        : {},
  });
}

const patchSchema = z.object({
  answers: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  elapsedSec: z.number().int().min(0).optional(),
  memoryTimers: z.record(z.string(), z.number().min(0)).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const owned = await loadOwnedSession(id);
  if ("error" in owned) return owned.error;
  const { session } = owned;
  if (session.status !== "IN_PROGRESS") {
    return jsonError(409, "该会话已提交或已放弃，无法继续作答。");
  }
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return jsonError(400, "请求体无效。");
  const { answers, elapsedSec, memoryTimers } = parsed.data;
  const slug = session.testVersion.test.slug;
  const bank = await loadBank(slug);
  if (!bank) return jsonError(404, `未找到测评：${slug}`);
  const itemOrder = Array.isArray(session.itemOrderJson)
    ? (session.itemOrderJson as string[])
    : [];
  const allowed = new Set(itemOrder);
  const questions = await db.question.findMany({
    where: { testVersionId: session.testVersionId },
    select: { id: true, questionCode: true, responseType: true },
  });
  const byCode = new Map(questions.map((q) => [q.questionCode, q]));

  const ops: Promise<unknown>[] = [];
  let saved = 0;
  if (answers) {
    for (const [code, value] of Object.entries(answers)) {
      if (!allowed.has(code)) continue;
      const q = byCode.get(code);
      if (!q) continue;
      // Validate the value against the bank (never trust the client):
      // choice items take a known option key; Likert takes 1-5.
      const bankQ = bank.questions.find((b) => b.code === code);
      if (!bankQ) continue;
      let stored: string | null = null;
      if (bankQ.responseType === "likert_5") {
        const n = typeof value === "number" ? value : Number(value);
        if (!Number.isInteger(n) || n < 1 || n > 5) continue;
        stored = String(n);
      } else {
        if (typeof value !== "string") continue;
        if (!(bankQ.options ?? []).some((o) => o.key === value)) continue;
        stored = value;
      }
      ops.push(
        db.answerRecord.upsert({
          where: { sessionId_questionId: { sessionId: session.id, questionId: q.id } },
          update: { selectedValue: stored },
          create: { sessionId: session.id, questionId: q.id, selectedValue: stored },
        }),
      );
      saved += 1;
    }
  }
  const data: Record<string, unknown> = {};
  if (elapsedSec !== undefined) {
    data.activeElapsedSec = Math.max(session.activeElapsedSec, elapsedSec);
  }
  if (memoryTimers) {
    const prev =
      session.memoryTimersJson && typeof session.memoryTimersJson === "object"
        ? (session.memoryTimersJson as Record<string, number>)
        : {};
    const merged: Record<string, number> = { ...prev };
    for (const [k, v] of Object.entries(memoryTimers)) {
      merged[k] = Math.max(merged[k] ?? 0, v);
    }
    data.memoryTimersJson = merged;
  }
  if (Object.keys(data).length > 0) {
    ops.push(db.assessmentSession.update({ where: { id: session.id }, data }));
  }
  await Promise.all(ops);
  const count = await db.answerRecord.count({ where: { sessionId: session.id } });
  return NextResponse.json({ ok: true, saved, answered: count });
}
