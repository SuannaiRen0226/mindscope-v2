import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import {
  bindAnonRecordsToUser,
  getAnonId,
  setUserSessionCookie,
} from "@/lib/auth";
import { hashPassword } from "@/lib/password";

const registerSchema = z.object({
  email: z.string().email("请输入有效邮箱地址"),
  password: z.string().min(8, "密码至少需要 8 位字符"),
  displayName: z.string().min(1, "请填写昵称").max(40, "昵称不超过 40 字"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "注册信息有误" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const displayName = parsed.data.displayName.trim();

    const db = await getDb();
    const existing = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.email, email));
    if (existing.length > 0) {
      return NextResponse.json({ error: "该邮箱已注册" }, { status: 409 });
    }

    const userId = `usr_${randomUUID()}`;
    const [insertedRow] = await db
      .insert(schema.users)
      .values({
        id: userId,
        email,
        passwordHash: hashPassword(parsed.data.password),
        displayName,
        role: "user",
        privacySettings: {
          allowAnonymizedStats: true,
          retentionMode: "standard",
        },
      })
      .returning();

    const created = {
      id: insertedRow.id,
      email: insertedRow.email,
      displayName: insertedRow.displayName,
      role: insertedRow.role,
      privacySettings: insertedRow.privacySettings,
    };

    const anonId = await getAnonId();
    await bindAnonRecordsToUser(db, anonId, userId);
    await setUserSessionCookie(userId);

    return NextResponse.json({ user: created, mergedAnonHistory: Boolean(anonId) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "注册失败" }, { status: 500 });
  }
}
