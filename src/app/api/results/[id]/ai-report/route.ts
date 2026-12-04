// MindScope V2.0 — POST /api/results/[id]/ai-report (Stage 4).
// Flow: deterministic scoring is ALREADY frozen in AssessmentResult
// (scored synchronously at submit). This endpoint only generates the
// interpretation layer from that frozen score. The AI receives a
// de-identified structured input (test name/version/theory/limits +
// dimension rows); it never sees answers, PII or the raw score JSON.
// Result is cached per resultId; failures degrade to the local rule
// report (FALLBACK) instead of erroring.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { jsonError, resolveGuestForRead } from "@/lib/api";
import { auth } from "@/auth";
import { normalizeScore } from "@/lib/ai/normalize";
import { generateAiReport } from "@/lib/ai";
import { checkRateLimit } from "@/lib/ai/rate-limit";

type AnyRecord = Record<string, unknown>;

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;
  const guestId = await resolveGuestForRead();

  const result = await db.assessmentResult.findUnique({
    where: { id },
    include: {
      session: { select: { guestSessionId: true } },
      testVersion: {
        include: {
          test: { select: { slug: true, name: true } },
          evidence: { take: 1 },
        },
      },
      aiReport: true,
    },
  });
  if (!result) return jsonError(404, "未找到该测评结果。");
  const ownedByUser = userId !== null && result.userId === userId;
  const ownedByGuest = guestId !== null && result.session.guestSessionId === guestId;
  if (!ownedByUser && !ownedByGuest) return jsonError(403, "该结果不属于当前用户。");

  const ownerKey = userId ? `user:${userId}` : `guest:${guestId}`;
  if (!checkRateLimit(ownerKey)) {
    return jsonError(429, "请求过于频繁，请稍后再试。");
  }

  // Cache: one report per result, reused on repeat calls.
  if (result.aiReport) {
    return NextResponse.json({
      status: result.aiReport.status,
      providerModel: result.aiReport.providerModel,
      promptVersion: result.aiReport.promptVersion,
      content: result.aiReport.structuredContentJson as AnyRecord | null,
      fallbackReason:
        result.aiReport.status === "FALLBACK" ? "已缓存的规则解读（AI 服务不可用时生成）。" : null,
      cached: true,
    });
  }

  const stored = result.scoresJson as {
    score: AnyRecord;
    testSlug: string;
    testName: string;
    version: string;
  };
  const slug = result.testVersion.test.slug;
  const normalized = normalizeScore(slug, stored.score, result.headline);
  const evidence = result.testVersion.evidence[0];
  const meta = {
    testName: result.testVersion.test.name,
    testSlug: slug,
    version: stored.version,
    theory: evidence?.theoryBasis ?? "",
    limits: [
      evidence ? `信度：${evidence.reliability}；效度：${evidence.validity}；常模：${evidence.norms}` : "",
      evidence?.ageApplicability ? `年龄适用：${evidence.ageApplicability}` : "",
      "本测评不换算 IQ，不提供百分位；未经验证的信效度数据标注为「暂无经过验证的数据」。",
    ]
      .filter(Boolean)
      .join(""),
  };
  // MBTI no-preference dimensions come from the frozen score itself.
  const mbtiDims = Array.isArray((stored.score as AnyRecord).dimensions)
    ? ((stored.score as AnyRecord).dimensions as AnyRecord[])
    : [];
  const noPreferenceDimensions = mbtiDims
    .filter((d) => d.noPreference === true)
    .map((d) => String(d.name ?? d.key ?? ""));

  const generated = await generateAiReport(meta, normalized, noPreferenceDimensions);
  await db.aIReport.upsert({
    where: { resultId: result.id },
    update: {},
    create: {
      resultId: result.id,
      userId,
      status: generated.status,
      providerModel: generated.providerModel,
      promptVersion: generated.promptVersion,
      structuredContentJson: generated.content as unknown as object,
      tokenUsage: generated.tokenUsage as unknown as object | undefined,
    },
  });
  return NextResponse.json({
    status: generated.status,
    providerModel: generated.providerModel,
    promptVersion: generated.promptVersion,
    content: generated.content,
    fallbackReason: generated.fallbackReason,
    cached: false,
  });
}
