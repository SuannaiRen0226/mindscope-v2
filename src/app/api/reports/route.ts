import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { getActorIdentity } from "@/lib/auth";
import { listActorReports } from "@/lib/queries";

export async function GET() {
  try {
    const db = await getDb();
    const actor = await getActorIdentity();
    const reports = await listActorReports(db, actor);
    return NextResponse.json({ reports });
  } catch {
    return NextResponse.json({ error: "读取报告列表失败" }, { status: 500 });
  }
}
