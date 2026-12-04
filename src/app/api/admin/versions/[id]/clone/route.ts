// MindScope V2.0 — clone a version into a new DRAFT (Stage 5). ADMIN only.
import { NextResponse } from "next/server";
import { requireAdminApi, checkCsrf, csrfForbidden, cloneVersion } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  if (!checkCsrf(req)) return csrfForbidden();
  const { id } = await ctx.params;
  try {
    const created = await cloneVersion(id, gate.admin.id);
    return NextResponse.json({ versionId: created.id, versionCode: created.versionCode }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "克隆失败" }, { status: 400 });
  }
}
