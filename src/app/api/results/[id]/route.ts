// MindScope V2.0 — GET /api/results/[id] : frozen result + per-item review.
// Review is computed from the stored answer map and the bank (stems,
// options, correct keys, explanations) — the score itself is never
// recomputed here; the frozen scoresJson is returned as-is.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { loadBank } from "@/lib/bank";
import { jsonError, resolveGuestForRead } from "@/lib/api";
import { auth } from "@/auth";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;
  const guestId = await resolveGuestForRead();
  if (!userId && !guestId) return jsonError(401, "访客会话已过期，请重新开始测评。");
  const result = await db.assessmentResult.findUnique({
    where: { id },
    include: {
      session: {
        select: {
          id: true,
          guestSessionId: true,
          formCode: true,
          itemOrderJson: true,
          testVersion: { include: { test: { select: { slug: true, name: true } } } },
        },
      },
    },
  });
  if (!result) return jsonError(404, "未找到该测评结果。");
  // Ownership: the logged-in owner (after guest claim) or the owning guest.
  const ownedByUser = userId !== null && result.userId === userId;
  const ownedByGuest = guestId !== null && result.session.guestSessionId === guestId;
  if (!ownedByUser && !ownedByGuest) {
    return jsonError(403, "该结果不属于当前用户。");
  }
  const slug = result.session.testVersion.test.slug;
  const bank = await loadBank(slug);
  if (!bank) return jsonError(404, `未找到测评：${slug}`);
  const stored = result.scoresJson as {
    score: Record<string, unknown>;
    answers: Record<string, { value: string | number; responseTimeMs: number | null }>;
    formCode: string;
    testSlug: string;
    testName: string;
    version: string;
    scoringContract: string;
  };
  const itemOrder = Array.isArray(result.session.itemOrderJson)
    ? (result.session.itemOrderJson as string[])
    : [];
  const byCode = new Map(bank.questions.map((q) => [q.code, q]));
  const review = itemOrder
    .map((code) => {
      const q = byCode.get(code);
      if (!q) return null;
      const saved = stored.answers?.[code];
      const correctKey =
        q.responseType === "single_choice" || q.responseType === "memory_choice"
          ? (q.options ?? [])[q.answer ?? -1]?.key ?? null
          : null;
      const selected = saved?.value;
      return {
        code: q.code,
        dimension: q.dimension,
        dimensionName: bank.dimensions.find((d) => d.key === q.dimension)?.name ?? q.dimension,
        stem: q.stem,
        likertText: q.likertText ?? null,
        responseType: q.responseType,
        options: (q.options ?? []).map((o) => ({ key: o.key, text: o.text, pts: o.pts ?? null })),
        selected: selected ?? null,
        // Choice items only: null for Likert / forced-3 (no right answer).
        correctKey,
        isCorrect: correctKey !== null && selected !== undefined ? selected === correctKey : null,
        explanation: q.explanation,
        source: q.source,
        reverseScored: q.reverseScored ?? false,
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  return NextResponse.json({
    result: {
      id: result.id,
      sessionId: result.sessionId,
      testSlug: slug,
      testName: result.session.testVersion.test.name,
      formCode: result.session.formCode,
      version: stored.version,
      headline: result.headline,
      durationSec: result.durationSec,
      createdAt: result.createdAt,
      scoringContract: stored.scoringContract,
      score: stored.score,
    },
    review,
  });
}

// DELETE /api/results/[id] (Stage 4): delete one report. Ownership:
// logged-in owner or the owning guest. Deleting the session cascades
// to its answers, the frozen result and the AI report.
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;
  const guestId = await resolveGuestForRead();
  const result = await db.assessmentResult.findUnique({
    where: { id },
    include: { session: { select: { id: true, guestSessionId: true } } },
  });
  if (!result) return jsonError(404, "未找到该测评结果。");
  const ownedByUser = userId !== null && result.userId === userId;
  const ownedByGuest = guestId !== null && result.session.guestSessionId === guestId;
  if (!ownedByUser && !ownedByGuest) return jsonError(403, "该结果不属于当前用户。");
  await db.assessmentSession.delete({ where: { id: result.session.id } });
  return NextResponse.json({ ok: true });
}
