import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { writeAdminAuditLog } from "@/lib/admin-versioning";

const evidencePatchSchema = z.object({
  testId: z.string().min(1),
  reliabilityCronbachAlpha: z.string().min(1).optional(),
  reliabilityMcdonaldsOmega: z.string().min(1).optional(),
  testRetestReliability: z.string().min(1).optional(),
  validityContent: z.string().min(1).optional(),
  validityConstruct: z.string().min(1).optional(),
  validityConvergent: z.string().min(1).optional(),
  validityDiscriminant: z.string().min(1).optional(),
  validityCriterion: z.string().min(1).optional(),
  normSource: z.string().min(1).optional(),
  normSampleSize: z.string().min(1).optional(),
  normSamplingMethod: z.string().min(1).optional(),
  normAgeRange: z.string().min(1).optional(),
  normRegionLanguage: z.string().min(1).optional(),
  normCollectionDate: z.string().min(1).optional(),
  normVerified: z.boolean().optional(),
  sourceNote: z.string().optional(),
});

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = evidencePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "测量学数据参数有误" }, { status: 400 });
    }

    const { testId, sourceNote, ...fields } = parsed.data;
    const db = await getDb();

    const [updated] = await db
      .update(schema.psychometricEvidence)
      .set({
        ...fields,
        updatedAt: new Date(),
      })
      .where(eq(schema.psychometricEvidence.testId, testId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "未找到该测评的测量学证据记录" }, { status: 404 });
    }

    await writeAdminAuditLog(db, admin, {
      action: "update_evidence",
      targetType: "psychometric_evidence",
      targetId: testId,
      summary: `更新测评(${testId})的心理测量学信效度与常模状态`,
      sourceNote: sourceNote || "admin_evidence_editor",
    });

    return NextResponse.json({ evidence: updated });
  } catch {
    return NextResponse.json({ error: "更新测量学数据失败" }, { status: 500 });
  }
}
