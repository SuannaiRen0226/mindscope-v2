import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { getActorIdentity } from "@/lib/auth";
import {
  getActorFavoriteTestIds,
  listActorReports,
  listPublishedTests,
} from "@/lib/queries";

const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(40).optional(),
  privacySettings: z
    .object({
      allowAnonymizedStats: z.boolean(),
      retentionMode: z.enum(["standard", "minimal"]),
    })
    .optional(),
});

export async function GET() {
  try {
    const db = await getDb();
    const actor = await getActorIdentity();
    const [reports, favoriteIds, tests] = await Promise.all([
      listActorReports(db, actor),
      getActorFavoriteTestIds(db, actor),
      listPublishedTests(db),
    ]);

    return NextResponse.json({
      user: actor.user,
      hasAnonSession: Boolean(actor.anonId),
      reports,
      favoriteIds,
      tests,
    });
  } catch {
    return NextResponse.json({ error: "加载个人中心失败" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const actor = await getActorIdentity();
    if (!actor.user) {
      return NextResponse.json(
        { error: "请先登录后再修改账号设置" },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "设置参数无效" }, { status: 400 });
    }

    const db = await getDb();
    const patchValues: Partial<typeof schema.users.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (parsed.data.displayName !== undefined) {
      patchValues.displayName = parsed.data.displayName.trim();
    }
    if (parsed.data.privacySettings !== undefined) {
      patchValues.privacySettings = parsed.data.privacySettings;
    }

    const [updatedRow] = await db
      .update(schema.users)
      .set(patchValues)
      .where(eq(schema.users.id, actor.user.id))
      .returning();

    const updated = {
      id: updatedRow.id,
      email: updatedRow.email,
      displayName: updatedRow.displayName,
      role: updatedRow.role,
      privacySettings: updatedRow.privacySettings,
    };

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "保存设置失败" }, { status: 500 });
  }
}
