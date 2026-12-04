// MindScope V2.0 — POST /api/sessions/[id]/submit : score once with the
// Stage 2 deterministic engine and freeze the result in AssessmentResult.
// The full answer map is stored alongside the score so the result page
// can render per-item review without re-deriving anything.
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { loadBank, rebuildCognitiveForm } from "@/lib/bank";
import { jsonError, resolveGuestForRead } from "@/lib/api";
import { currentOwner, latestConsent, researchContributionAllowed } from "@/lib/account";
import { scoreTest, type AnswerMap } from "@/psychometrics/scoring";

const submitSchema = z.object({
  durationSec: z.number().int().min(0).optional(),
  elapsedSec: z.number().int().min(0).optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guestId = await resolveGuestForRead();
  if (!guestId) return jsonError(401, "访客会话已过期，请重新开始测评。");
  const session = await db.assessmentSession.findUnique({
    where: { id },
    include: {
      testVersion: { include: { test: { select: { slug: true, name: true } } } },
      answers: { select: { questionId: true, selectedValue: true, responseTimeMs: true } },
      result: { select: { id: true } },
    },
  });
  if (!session) return jsonError(404, "未找到该测评会话。");
  if (session.guestSessionId !== guestId) {
    return jsonError(403, "该会话不属于当前访客。");
  }
  // Idempotent re-submit: return the frozen result instead of re-scoring.
  if (session.result) {
    return NextResponse.json({ resultId: session.result.id, alreadySubmitted: true });
  }
  if (session.status !== "IN_PROGRESS") {
    return jsonError(409, "该会话已提交或已放弃，无法交卷。");
  }
  const body = await req.json().catch(() => null);
  const parsed = submitSchema.safeParse(body ?? {});
  const durationSec =
    parsed.success && parsed.data.durationSec !== undefined
      ? parsed.data.durationSec
      : (parsed.success && parsed.data.elapsedSec !== undefined
        ? parsed.data.elapsedSec
        : session.activeElapsedSec);

  const slug = session.testVersion.test.slug;
  const bank = await loadBank(slug);
  if (!bank) return jsonError(404, `未找到测评：${slug}`);
  const questions = await db.question.findMany({
    where: { testVersionId: session.testVersionId },
    select: { id: true, questionCode: true, responseType: true },
  });
  const metaById = new Map(questions.map((q) => [q.id, q]));
  const answers: AnswerMap = {};
  const answerDetail: Record<string, { value: string | number; responseTimeMs: number | null }> = {};
  for (const a of session.answers) {
    const q = metaById.get(a.questionId);
    if (!q) continue;
    const value = q.responseType === "likert_5" ? Number(a.selectedValue) : a.selectedValue;
    answers[q.questionCode] = value;
    answerDetail[q.questionCode] = { value, responseTimeMs: a.responseTimeMs ?? null };
  }

  // Score exactly once, deterministically, then freeze as plain JSON
  // (JSON round-trip strips any non-JSON-safe value before storage).
  let scoreJson: Record<string, unknown>;
  try {
    const score =
      slug === "cognitive"
        ? (() => {
            const itemOrder = Array.isArray(session.itemOrderJson)
              ? (session.itemOrderJson as string[])
              : [];
            const form = rebuildCognitiveForm(bank, session.formCode, itemOrder);
            return scoreTest(bank, answers, { cognitiveForm: form });
          })()
        : scoreTest(bank, answers);
    scoreJson = JSON.parse(JSON.stringify(score)) as Record<string, unknown>;
  } catch (e) {
    return jsonError(500, `计分失败：${e instanceof Error ? e.message : String(e)}`);
  }

  const headline = headlineFor(slug, scoreJson);

  // De-identified research contribution (Stage 4): written ONLY with
  // explicit DEIDENTIFIED_RESEARCH consent AND a known, compliant age
  // band (UNDER_14 and NOT_PROVIDED both block). The row carries no
  // userId, sessionId or IP — only version, form, age band, the answer
  // matrix, duration and the submission month.
  const owner = await currentOwner();
  const researchConsent = await latestConsent(owner, "DEIDENTIFIED_RESEARCH");
  const allowResearch = researchContributionAllowed(owner, researchConsent);
  const submittedMonth = new Date().toISOString().slice(0, 7);

  const result = await db.$transaction(async (tx) => {
    const created = await tx.assessmentResult.create({
      data: {
        sessionId: session.id,
        testVersionId: session.testVersionId,
        headline,
        scoresJson: {
          score: scoreJson,
          answers: answerDetail,
          formCode: session.formCode,
          testSlug: slug,
          testName: session.testVersion.test.name,
          version: bank.version,
          scoringContract: "v2.0.0-stage2",
        } as unknown as Prisma.InputJsonValue,
        durationSec,
      },
    });
    await tx.assessmentSession.update({
      where: { id: session.id },
      data: { status: "SUBMITTED", activeElapsedSec: durationSec },
    });
    if (allowResearch && owner.ageBand) {
      await tx.researchContribution.create({
        data: {
          testVersionId: session.testVersionId,
          formCode: session.formCode,
          ageBand: owner.ageBand as "UNDER_14" | "AGE_14_17" | "AGE_18_24" | "AGE_25_PLUS" | "NOT_PROVIDED",
          answersMatrixJson: answerDetail as unknown as Prisma.InputJsonValue,
          durationSec,
          submittedMonth,
        },
      });
    }
    return created;
  });
  return NextResponse.json({ resultId: result.id, headline }, { status: 201 });
}

/** One-line headline per test, derived only from the frozen score. */
function headlineFor(slug: string, score: Record<string, unknown>): string {
  switch (slug) {
    case "cognitive": {
      const correct = score.correct as number | undefined;
      const total = score.total as number | undefined;
      return typeof correct === "number" && typeof total === "number"
        ? `答对 ${correct} / ${total} 题`
        : "认知测评已完成";
    }
    case "mbti":
      return `类型倾向：${String(score.typeCode ?? "")}`;
    case "riasec":
      return `兴趣组合：${String(score.top3Code ?? "")}`;
    case "critical": {
      const correct = score.correct as number | undefined;
      const total = score.total as number | undefined;
      return typeof correct === "number" && typeof total === "number"
        ? `答对 ${correct} / ${total} 题`
        : "批判性思维测评已完成";
    }
    case "phq9":
    case "gad7": {
      const pts = score.pointsTotal as number | undefined;
      const max = score.pointsMax as number | undefined;
      const band = score.band as string | undefined;
      return typeof pts === "number" && typeof max === "number"
        ? `筛查总分 ${pts} / ${max} 分${band ? `（${band}）` : ""}`
        : "筛查已完成";
    }
    case "pss": {
      const pts = score.pointsTotal as number | undefined;
      const max = score.pointsMax as number | undefined;
      return typeof pts === "number" && typeof max === "number"
        ? `总分 ${pts} / ${max} 分`
        : "压力感受自评已完成";
    }
    default:
      return "测评已完成";
  }
}
