import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 403 });
  }

  try {
    const db = await getDb();
    const logs = await db
      .select()
      .from(schema.adminAuditLogs)
      .orderBy(desc(schema.adminAuditLogs.createdAt))
      .limit(100);
    return NextResponse.json({ logs });
  } catch {
    return NextResponse.json({ error: "读取审计日志失败" }, { status: 500 });
  }
}
