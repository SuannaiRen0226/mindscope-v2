// MindScope V2.0 — research reference management (Stage 5). ADMIN only.
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi, checkCsrf, csrfForbidden, audit } from "@/lib/admin";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  const versionId = new URL(req.url).searchParams.get("versionId");
  if (!versionId) return NextResponse.json({ error: "缺少 versionId" }, { status: 400 });
  const rows = await db.researchReference.findMany({ where: { testVersionId: versionId }, orderBy: { year: "desc" } });
  return NextResponse.json({ references: rows });
}

const refSchema = z.object({
  testVersionId: z.string().min(1),
  title: z.string().min(1).max(1000),
  authors: z.string().max(1000).default(""),
  year: z.number().int().nullable().optional(),
  doi: z.string().max(200).nullable().optional(),
  url: z.string().max(1000).nullable().optional(),
  sample: z.string().max(1000).default(""),
  ageRange: z.string().max(200).default(""),
  conclusion: z.string().max(5000).default(""),
  scope: z.string().max(1000).default(""),
});

export async function POST(req: Request) {
  const gate = await requireAdminApi();
  if (!gate.ok) return gate.response;
  if (!checkCsrf(req)) return csrfForbidden();
  const body = await req.json().catch(() => null);
  const parsed = refSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "输入无效" }, { status: 400 });
  const created = await db.researchReference.create({ data: parsed.data });
  await audit(gate.admin.id, "REFERENCE_CREATE", "ResearchReference", created.id, `新增文献：${parsed.data.title.slice(0, 60)}`);
  return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}
