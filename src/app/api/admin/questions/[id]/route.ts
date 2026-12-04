// MindScope V2.0 — edit / delete one question (Stage 5). ADMIN only.
// In-place edit is HARD-BLOCKED for a PUBLISHED version that already has
// sessions (see inPlaceEditBlockReason); such changes must go through
// clone -> edit draft -> lint -> publish.
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi, checkCsrf, csrfForbidden, audit, inPlaceEditBlockReason } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  stem: z.string().min(1).max(2000).optional(),
  enStem: z.string().max(2000).nullable().optional(),
  explanation: z.string().max(5000).optional(),
  source: z.string().max(2000).optional(),
  designBasis: z.string().max(5000).optional(),
  subDimension: z.string().max(200).nullable().optional(),
  difficulty: z.enum(["basic", "medium", "hard"]).nullable().optional(),
  reverseScored: z.boolean().optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  if (!checkCsrf(req)) return csrfForbidden();
  const { id } = await ctx.params;
  const q = await db.question.findUnique({ where: { id }, select: { testVersionId: true, questionCode: true } });
  if (!q) return NextResponse.json({ error: "题目不存在" }, { status: 404 });
  const blocked = await inPlaceEditBlockReason(q.testVersionId);
  if (blocked) return NextResponse.json({ error: blocked }, { status: 409 });
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "输入无效" }, { status: 400 });
  const { enStem, ...rest } = parsed.data;
  const current = await db.question.findUnique({ where: { id }, select: { payloadJson: true } });
  const payload = { ...((current?.payloadJson ?? {}) as Record<string, unknown>) };
  if (enStem !== undefined) {
    if (enStem === null) delete payload.enStem;
    else payload.enStem = enStem;
  }
  const updated = await db.question.update({
    where: { id },
    data: { ...rest, payloadJson: payload as object },
  });
  await audit(gate.admin.id, "QUESTION_UPDATE", "Question", id, `修改题目 ${q.questionCode}`);
  return NextResponse.json({ ok: true, questionCode: updated.questionCode });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  if (!checkCsrf(req)) return csrfForbidden();
  const { id } = await ctx.params;
  const q = await db.question.findUnique({ where: { id }, select: { testVersionId: true, questionCode: true } });
  if (!q) return NextResponse.json({ error: "题目不存在" }, { status: 404 });
  const blocked = await inPlaceEditBlockReason(q.testVersionId);
  if (blocked) return NextResponse.json({ error: blocked }, { status: 409 });
  const hasAnswers = await db.answerRecord.count({ where: { questionId: id } });
  if (hasAnswers > 0) return NextResponse.json({ error: "该题目已有作答记录，不可删除" }, { status: 409 });
  await db.question.delete({ where: { id } });
  await audit(gate.admin.id, "QUESTION_DELETE", "Question", id, `删除题目 ${q.questionCode}`);
  return NextResponse.json({ ok: true });
}
