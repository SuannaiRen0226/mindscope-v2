// MindScope V2.0 — admin item-analysis dashboard data (Stage 5). ADMIN only.
// N < 30: the response locks every statistic and reports only the current N.
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin";
import { versionDashboard } from "@/lib/admin-stats";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ versionId: string }> }) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  const { versionId } = await ctx.params;
  const data = await versionDashboard(versionId);
  if (!data) return NextResponse.json({ error: "版本不存在" }, { status: 404 });
  return NextResponse.json(data);
}
