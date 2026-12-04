// MindScope V2.0 — delete one research reference (Stage 5). ADMIN only.
import { NextResponse } from "next/server";
import { requireAdminApi, checkCsrf, csrfForbidden, audit } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  if (!checkCsrf(req)) return csrfForbidden();
  const { id } = await ctx.params;
  const exists = await db.researchReference.findUnique({ where: { id } });
  if (!exists) return NextResponse.json({ error: "文献不存在" }, { status: 404 });
  await db.researchReference.delete({ where: { id } });
  await audit(gate.admin.id, "REFERENCE_DELETE", "ResearchReference", id, `删除文献：${exists.title.slice(0, 60)}`);
  return NextResponse.json({ ok: true });
}
