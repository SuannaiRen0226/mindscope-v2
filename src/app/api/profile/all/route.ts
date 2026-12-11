import { NextResponse } from "next/server";
import { eq, or } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { getActorIdentity } from "@/lib/auth";

export async function DELETE() {
  try {
    const db = await getDb();
    const actor = await getActorIdentity();
    if (!actor.user && !actor.anonId) {
      return NextResponse.json({ deletedCount: 0 });
    }

    const sessionFilter =
      actor.user && actor.anonId
        ? or(
            eq(schema.testSessions.userId, actor.user.id),
            eq(schema.testSessions.anonId, actor.anonId)
          )
        : actor.user
          ? eq(schema.testSessions.userId, actor.user.id)
          : eq(schema.testSessions.anonId, actor.anonId!);

    const favFilter =
      actor.user && actor.anonId
        ? or(
            eq(schema.userFavorites.userId, actor.user.id),
            eq(schema.userFavorites.anonId, actor.anonId)
          )
        : actor.user
          ? eq(schema.userFavorites.userId, actor.user.id)
          : eq(schema.userFavorites.anonId, actor.anonId!);

    const consentFilter =
      actor.user && actor.anonId
        ? or(
            eq(schema.consentRecords.userId, actor.user.id),
            eq(schema.consentRecords.anonId, actor.anonId)
          )
        : actor.user
          ? eq(schema.consentRecords.userId, actor.user.id)
          : eq(schema.consentRecords.anonId, actor.anonId!);

    const feedbackFilter =
      actor.user && actor.anonId
        ? or(
            eq(schema.userFeedbacks.userId, actor.user.id),
            eq(schema.userFeedbacks.anonId, actor.anonId)
          )
        : actor.user
          ? eq(schema.userFeedbacks.userId, actor.user.id)
          : eq(schema.userFeedbacks.anonId, actor.anonId!);

    const deletedSessions = await db
      .delete(schema.testSessions)
      .where(sessionFilter)
      .returning();
    await db.delete(schema.userFeedbacks).where(feedbackFilter);
    await db.delete(schema.consentRecords).where(consentFilter);
    await db.delete(schema.userFavorites).where(favFilter);

    return NextResponse.json({
      deletedCount: deletedSessions.length,
      clearedAll: true,
    });
  } catch {
    return NextResponse.json({ error: "清空个人数据失败" }, { status: 500 });
  }
}
