// MindScope V2.0 — GET /api/stats/[slug] : live sample statistics.
// N < 30 returns only the current N (no statistical values — rendering
// fake statistics is forbidden). N >= 30 returns real values computed
// from submitted sessions, labelled as preliminary platform-sample
// exploration statistics, never as national norms.
import { NextResponse } from "next/server";
import { statsForTest } from "@/lib/stats-service";
import { jsonError } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stats = await statsForTest(slug);
  if (!stats) return jsonError(404, `未找到测评：${slug}`);
  return NextResponse.json(stats);
}
