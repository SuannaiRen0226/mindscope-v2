// MindScope V2.0 — add a question to a DRAFT version (Stage 5). ADMIN only.
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdminApi, checkCsrf, csrfForbidden, audit, inPlaceEditBlockReason } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  questionCode: z.string().min(1).max(40),
  dimensionKey: z.string().min(1),
  stem: z.string().min(1).max(2000),
  enStem: z.string().max(2000).optional(),
  responseType: z.enum(["single_choice", "likert_5", "forced_3", "memory_choice"]),
  difficulty: z.enum(["basic", "medium", "hard"]).nullable().optional(),
  subDimension: z.string().max(200).nullable().optional(),
  reverseScored: z.boolean().optional(),
  explanation: z.string().max(5000).default(""),
  source: z.string().max(2000).default(""),
  designBasis: z.string().max(5000).default(""),
  options: z.array(z.object({ key: z.string(), text: z.string(), pts: z.number().optional(), pole: z.string().optional() })).optional(),
  answer: z.number().int().optional(),
});

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  if (!checkCsrf(req)) return csrfForbidden();
  const { id: versionId } = await ctx.params;
  const version = await db.testVersion.findUnique({ where: { id: versionId }, select: { status: true } });
  if (!version) return NextResponse.json({ error: "版本不存在" }, { status: 404 });
  if (version.status !== "DRAFT") {
    return NextResponse.json({ error: "只能向草稿版本添加题目；已发布版本请先克隆。" }, { status: 409 });
  }
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "输入无效" }, { status: 400 });
  const d = parsed.data;
  const dim = await db.testDimension.findUnique({
    where: { testVersionId_key: { testVersionId: versionId, key: d.dimensionKey } },
  });
  if (!dim) return NextResponse.json({ error: `维度 ${d.dimensionKey} 不存在于该版本` }, { status: 400 });
  const exists = await db.question.findUnique({
    where: { testVersionId_questionCode: { testVersionId: versionId, questionCode: d.questionCode } },
  });
  if (exists) return NextResponse.json({ error: `题号 ${d.questionCode} 已存在` }, { status: 409 });
  const payload: Record<string, unknown> = {};
  if (d.options) payload.options = d.options;
  if (d.enStem) payload.enStem = d.enStem;
  const scoringKey: Record<string, unknown> =
    d.responseType === "single_choice" || d.responseType === "memory_choice"
      ? { answer: d.answer ?? 0, options: (d.options ?? []).map((o) => ({ key: o.key, pts: o.pts ?? null })) }
      : d.responseType === "forced_3"
        ? { poles: (d.options ?? []).map((o) => ({ key: o.key, pole: o.pole })) }
        : { reverseScored: d.reverseScored ?? false };
  const created = await db.question.create({
    data: {
      testVersionId: versionId,
      dimensionId: dim.id,
      questionCode: d.questionCode,
      subDimension: d.subDimension ?? null,
      difficulty: d.difficulty ?? null,
      responseType: d.responseType,
      stem: d.stem,
      payloadJson: payload as Prisma.InputJsonValue,
      scoringKeyJson: scoringKey as Prisma.InputJsonValue,
      reverseScored: d.reverseScored ?? false,
      explanation: d.explanation,
      source: d.source,
      designBasis: d.designBasis,
      reviewStatus: "needs_review",
    },
  });
  await audit(gate.admin.id, "QUESTION_CREATE", "Question", created.id, `新增题目 ${d.questionCode}（版本草稿）`);
  return NextResponse.json({ ok: true, questionId: created.id, questionCode: created.questionCode }, { status: 201 });
}
