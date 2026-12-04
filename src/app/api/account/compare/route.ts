// MindScope V2.0 — GET /api/account/compare?slug=… (Stage 4).
// Longitudinal comparison: the two most recent results for the same
// test (same version or a compatible version), shown side by side as
// RAW dimension values. The response and the UI both state clearly
// that no significance test has been performed — a change in raw
// scores may reflect measurement error, not a real change.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentOwner } from "@/lib/account";
import { normalizeScore } from "@/lib/ai/normalize";
import { jsonError } from "@/lib/api";

type AnyRecord = Record<string, unknown>;

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug");
  if (!slug) return jsonError(400, "缺少 slug 参数。");
  const owner = await currentOwner();
  if (!owner.userId && !owner.guestId) return NextResponse.json({ pair: [] });
  const where: AnyRecord = { testVersion: { test: { slug } } };
  if (owner.userId) where.userId = owner.userId;
  else where.session = { guestSessionId: owner.guestId };

  const rows = await db.assessmentResult.findMany({
    where: where as never,
    include: {
      session: { select: { formCode: true } },
      testVersion: { include: { test: { select: { slug: true, name: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 2,
  });
  const pair = rows.map((r) => {
    const stored = r.scoresJson as { score: AnyRecord; version: string };
    const normalized = normalizeScore(slug, stored.score, r.headline);
    return {
      id: r.id,
      version: stored.version,
      formCode: r.session.formCode,
      headline: r.headline,
      createdAt: r.createdAt,
      rows: normalized.rows,
    };
  });
  return NextResponse.json({
    pair,
    note: "仅并排展示两次的原始分，未作显著性检验；分数变化可能来自测量误差、作答状态或环境变化，不代表真实能力或人格发生了变化。",
  });
}
