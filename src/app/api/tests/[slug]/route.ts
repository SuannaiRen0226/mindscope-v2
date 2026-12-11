import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { getActorIdentity } from "@/lib/auth";
import {
  getActiveSessionForTest,
  getActorFavoriteTestIds,
  getTestDetailBySlug,
} from "@/lib/queries";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const db = await getDb();
    const detail = await getTestDetailBySlug(db, slug);
    if (!detail) {
      return NextResponse.json({ error: "测评不存在" }, { status: 404 });
    }

    const actor = await getActorIdentity();
    const [favoriteIds, activeSession] = await Promise.all([
      getActorFavoriteTestIds(db, actor),
      getActiveSessionForTest(db, detail.test.id, actor),
    ]);

    return NextResponse.json({
      ...detail,
      isFavorite: favoriteIds.includes(detail.test.id),
      activeSession: activeSession
        ? {
            id: activeSession.id,
            currentIndex: activeSession.currentIndex,
            elapsedSec: activeSession.elapsedSec,
            startedAt: activeSession.startedAt,
          }
        : null,
    });
  } catch {
    return NextResponse.json(
      { error: "获取测评详情失败" },
      { status: 500 }
    );
  }
}
