import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq, or } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { ensureAnonId, getActorIdentity, getCurrentUser } from "@/lib/auth";

const favSchema = z.object({
  testId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = favSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "缺少 testId" }, { status: 400 });
    }

    const db = await getDb();
    const user = await getCurrentUser();
    const anonId = await ensureAnonId();
    const { testId } = parsed.data;

    const ownerFilter = user
      ? or(
          eq(schema.userFavorites.userId, user.id),
          eq(schema.userFavorites.anonId, anonId)
        )
      : eq(schema.userFavorites.anonId, anonId);

    const existing = await db
      .select({ id: schema.userFavorites.id })
      .from(schema.userFavorites)
      .where(and(eq(schema.userFavorites.testId, testId), ownerFilter));

    if (existing.length === 0) {
      await db.insert(schema.userFavorites).values({
        id: `fav_${randomUUID()}`,
        userId: user?.id ?? null,
        anonId,
        testId,
      });
    }

    return NextResponse.json({ favorited: true, testId });
  } catch {
    return NextResponse.json({ error: "收藏失败" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const url = new URL(req.url);
    const body = await req.json().catch(() => null);
    const testId = url.searchParams.get("testId") || body?.testId;
    if (!testId || typeof testId !== "string") {
      return NextResponse.json({ error: "缺少 testId" }, { status: 400 });
    }

    const db = await getDb();
    const actor = await getActorIdentity();
    if (!actor.user && !actor.anonId) {
      return NextResponse.json({ favorited: false, testId });
    }

    const ownerFilter =
      actor.user && actor.anonId
        ? or(
            eq(schema.userFavorites.userId, actor.user.id),
            eq(schema.userFavorites.anonId, actor.anonId)
          )
        : actor.user
          ? eq(schema.userFavorites.userId, actor.user.id)
          : eq(schema.userFavorites.anonId, actor.anonId!);

    await db
      .delete(schema.userFavorites)
      .where(and(eq(schema.userFavorites.testId, testId), ownerFilter));

    return NextResponse.json({ favorited: false, testId });
  } catch {
    return NextResponse.json({ error: "取消收藏失败" }, { status: 500 });
  }
}
