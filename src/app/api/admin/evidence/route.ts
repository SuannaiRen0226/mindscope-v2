// MindScope V2.0 — psychometric evidence management (Stage 5). ADMIN only.
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdminApi, checkCsrf, csrfForbidden, audit } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  const versionId = new URL(req.url).searchParams.get("versionId");
  if (!versionId) return NextResponse.json({ error: "缺少 versionId" }, { status: 400 });
  const rows = await db.psychometricEvidence.findMany({ where: { testVersionId: versionId } });
  return NextResponse.json({ evidence: rows });
}

const evidenceSchema = z.object({
  testVersionId: z.string().min(1),
  theoryBasis: z.string().max(8000).default(""),
  sourceTraceable: z.boolean().optional(),
  researchBasis: z.string().max(8000).default(""),
  contentReview: z.string().max(8000).default(""),
  ageApplicability: z.string().max(8000).default(""),
  reliability: z.string().max(2000).default("暂无经过验证的数据"),
  validity: z.string().max(2000).default("暂无经过验证的数据"),
  translationVerified: z.boolean().optional(),
  norms: z.string().max(2000).default("暂无经过验证的数据"),
  authorization: z.string().max(2000).default(""),
  youthNotes: z.string().max(8000).default(""),
  blueprintJson: z.record(z.unknown()).optional(),
});

export async function POST(req: Request) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  if (!checkCsrf(req)) return csrfForbidden();
  const body = await req.json().catch(() => null);
  const parsed = evidenceSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "输入无效" }, { status: 400 });
  const created = await db.psychometricEvidence.create({
    data: { ...parsed.data, blueprintJson: (parsed.data.blueprintJson ?? {}) as Prisma.InputJsonValue },
  });
  await audit(gate.admin.id, "EVIDENCE_CREATE", "PsychometricEvidence", created.id, `新增证据说明（版本 ${parsed.data.testVersionId.slice(0, 8)}）`);
  return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}
