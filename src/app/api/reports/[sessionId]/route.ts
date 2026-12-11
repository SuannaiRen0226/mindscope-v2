import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { canAccessRecord, getActorIdentity } from "@/lib/auth";
import { getFullReportBySessionId } from "@/lib/queries";

export async function GET(
  _req: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await context.params;
    const db = await getDb();
    const actor = await getActorIdentity();
    const data = await getFullReportBySessionId(db, sessionId);
    if (!data) {
      return NextResponse.json({ error: "报告不存在或尚未完成" }, { status: 404 });
    }
    if (!canAccessRecord(data.session, actor)) {
      return NextResponse.json({ error: "无权查看该报告" }, { status: 403 });
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "读取测评报告失败" }, { status: 500 });
  }
}
