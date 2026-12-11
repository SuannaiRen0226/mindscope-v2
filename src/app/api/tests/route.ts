import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { getActorIdentity } from "@/lib/auth";
import { getActorFavoriteTestIds, listPublishedTests } from "@/lib/queries";

export async function GET() {
  try {
    const db = await getDb();
    const actor = await getActorIdentity();
    const [tests, favoriteIds] = await Promise.all([
      listPublishedTests(db),
      getActorFavoriteTestIds(db, actor),
    ]);

    return NextResponse.json({
      tests: tests.map((t) => ({
        ...t,
        isFavorite: favoriteIds.includes(t.id),
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "读取测评列表失败" },
      { status: 500 }
    );
  }
}
