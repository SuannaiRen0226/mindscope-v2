// MindScope V2.0 — shared result loader for print / HTML export
// (server-side PDF export was removed 2026-12-05)
// (Stage 4). Same ownership rules as GET /api/results/[id]: the caller
// must be the guest who owns the session, or the logged-in user who owns
// the result. The score itself is never recomputed — the frozen
// scoresJson is returned as-is; the review is rebuilt from the stored
// answer map + bank (stems, options, explanations).
import { db } from "@/lib/db";
import { loadBank } from "@/lib/bank";
import { auth } from "@/auth";
import { guestIdFromCookies } from "@/lib/guest";
import { cookies } from "next/headers";

export interface ReviewItem {
  code: string;
  dimensionName: string;
  stem: string;
  likertText: string | null;
  responseType: string;
  options: { key: string; text: string; pts: number | null }[];
  selected: string | number | null;
  correctKey: string | null;
  isCorrect: boolean | null;
  explanation: string;
  source: string;
  reverseScored: boolean;
}

export interface ResultView {
  result: {
    id: string;
    sessionId: string;
    testSlug: string;
    testName: string;
    formCode: string;
    version: string;
    headline: string;
    durationSec: number;
    createdAt: Date;
    scoringContract: string;
    score: Record<string, unknown>;
  };
  review: ReviewItem[];
  aiReport: {
    status: string;
    providerModel: string | null;
    promptVersion: string;
    content: Record<string, unknown> | null;
  } | null;
  ageBand: string | null;
}

export async function loadResultView(
  id: string,
): Promise<{ view: ResultView | null; status: number; error?: string }> {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;
  const jar = await cookies();
  const guestId = await guestIdFromCookies(jar);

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
      aiReport: true,
    },
  });
  if (!result) return { view: null, status: 404, error: "未找到该测评结果。" };
  const ownedByUser = userId !== null && result.userId === userId;
  const ownedByGuest = guestId !== null && result.session.guestSessionId === guestId;
  if (!ownedByUser && !ownedByGuest) return { view: null, status: 403, error: "该结果不属于当前用户。" };

  let ageBand: string | null = null;
  if (userId) {
    const u = await db.user.findUnique({ where: { id: userId }, select: { ageBand: true } });
    ageBand = u?.ageBand ?? null;
  } else if (guestId) {
    const g = await db.guestSession.findUnique({ where: { id: guestId }, select: { ageBand: true } });
    ageBand = g?.ageBand ?? null;
  }

  const slug = result.session.testVersion.test.slug;
  const bank = await loadBank(slug);
  if (!bank) return { view: null, status: 404, error: `未找到测评：${slug}` };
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
        dimensionName: bank.dimensions.find((d) => d.key === q.dimension)?.name ?? q.dimension,
        stem: q.stem,
        likertText: q.likertText ?? null,
        responseType: q.responseType as string,
        options: (q.options ?? []).map((o) => ({ key: o.key, text: o.text, pts: o.pts ?? null })),
        selected: selected ?? null,
        correctKey,
        isCorrect: correctKey !== null && selected !== undefined ? selected === correctKey : null,
        explanation: q.explanation,
        source: q.source,
        reverseScored: q.reverseScored ?? false,
      } satisfies ReviewItem;
    })
    .filter((r) => r !== null) as ReviewItem[];

  return {
    view: {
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
      aiReport: result.aiReport
        ? {
            status: result.aiReport.status,
            providerModel: result.aiReport.providerModel,
            promptVersion: result.aiReport.promptVersion,
            content: (result.aiReport.structuredContentJson as Record<string, unknown> | null) ?? null,
          }
        : null,
      ageBand,
    },
    status: 200,
  };
}
