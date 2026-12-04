// MindScope V2.0 — update one evidence record (Stage 5). ADMIN only.
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdminApi, checkCsrf, csrfForbidden, audit } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  theoryBasis: z.string().max(8000).optional(),
  researchBasis: z.string().max(8000).optional(),
  contentReview: z.string().max(8000).optional(),
  ageApplicability: z.string().max(8000).optional(),
  reliability: z.string().max(2000).optional(),
  validity: z.string().max(2000).optional(),
  norms: z.string().max(2000).optional(),
  authorization: z.string().max(2000).optional(),
  youthNotes: z.string().max(8000).optional(),
  sourceTraceable: z.boolean().optional(),
  translationVerified: z.boolean().optional(),
  blueprintJson: z.record(z.unknown()).optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  if (!checkCsrf(req)) return csrfForbidden();
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "输入无效" }, { status: 400 });
  const exists = await db.psychometricEvidence.findUnique({ where: { id } });
  if (!exists) return NextResponse.json({ error: "证据记录不存在" }, { status: 404 });
  const { blueprintJson, ...rest } = parsed.data;
  await db.psychometricEvidence.update({
    where: { id },
    data: { ...rest, ...(blueprintJson !== undefined ? { blueprintJson: blueprintJson as Prisma.InputJsonValue } : {}) },
  });
  await audit(gate.admin.id, "EVIDENCE_UPDATE", "PsychometricEvidence", id, "更新证据说明");
  return NextResponse.json({ ok: true });
}
