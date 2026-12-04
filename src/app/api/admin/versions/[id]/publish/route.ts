// MindScope V2.0 — publish a DRAFT version after linter QC (Stage 5).
// ADMIN only. The old published version is archived, never edited.
import { NextResponse } from "next/server";
import { requireAdminApi, checkCsrf, csrfForbidden, publishVersion } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  if (!checkCsrf(req)) return csrfForbidden();
  const { id } = await ctx.params;
  try {
    const published = await publishVersion(id, gate.admin.id);
    return NextResponse.json({ versionId: published.id, versionCode: published.versionCode, status: published.status });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "发布失败" }, { status: 400 });
  }
}
