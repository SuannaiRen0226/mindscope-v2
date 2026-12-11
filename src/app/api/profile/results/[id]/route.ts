import { NextResponse } from "next/server";
import { eq, or } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { canAccessRecord, getActorIdentity } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await getDb();
    const actor = await getActorIdentity();

    const rows = await db
      .select()
      .from(schema.testResults)
      .where(
        or(
          eq(schema.testResults.id, id),
          eq(schema.testResults.sessionId, id)
        )
      );
    const result = rows[0];
    if (!result) {
      return NextResponse.json({ error: "未找到对应记录" }, { status: 404 });
    }
    if (!canAccessRecord(result, actor)) {
      return NextResponse.json({ error: "无权删除该记录" }, { status: 403 });
    }

    // 删除 test_sessions 将级联清除 user_answers、test_results、ai_reports 和 consent_records
    await db
      .delete(schema.testSessions)
      .where(eq(schema.testSessions.id, result.sessionId));

    return NextResponse.json({ deleted: true, sessionId: result.sessionId });
  } catch {
    return NextResponse.json({ error: "删除记录失败" }, { status: 500 });
  }
}
