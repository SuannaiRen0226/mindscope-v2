import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { writeAdminAuditLog } from "@/lib/admin-versioning";

const createRefSchema = z.object({
  testId: z.string().min(1),
  citation: z.string().min(6),
  authors: z.string().min(2),
  year: z.string().min(2),
  title: z.string().min(2),
  journalOrPublisher: z.string().min(2),
  doiOrUrl: z.string().optional().nullable(),
  relevanceNote: z.string().min(2),
  verificationStatus: z
    .enum(["verified_literature", "theory_reference", "pending"])
    .default("verified_literature"),
});

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = createRefSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "文献参数有误" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const id = `ref_${randomUUID().slice(0, 8)}`;
    const [created] = await db
      .insert(schema.researchReferences)
      .values({
        id,
        ...parsed.data,
        doiOrUrl: parsed.data.doiOrUrl || null,
      })
      .returning();

    await writeAdminAuditLog(db, admin, {
      action: "add_reference",
      targetType: "research_reference",
      targetId: id,
      summary: `为测评(${parsed.data.testId})添加参考文献：${parsed.data.authors} (${parsed.data.year})`,
      sourceNote: parsed.data.doiOrUrl || "literature_entry",
    });

    return NextResponse.json({ reference: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "添加文献失败" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "缺少文献 id" }, { status: 400 });
    }

    const db = await getDb();
    const deleted = await db
      .delete(schema.researchReferences)
      .where(eq(schema.researchReferences.id, id))
      .returning();

    if (!deleted[0]) {
      return NextResponse.json({ error: "文献不存在" }, { status: 404 });
    }

    await writeAdminAuditLog(db, admin, {
      action: "delete_reference",
      targetType: "research_reference",
      targetId: id,
      summary: `移除参考文献：${deleted[0].title}`,
      sourceNote: "admin_console",
    });

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "删除文献失败" }, { status: 500 });
  }
}
