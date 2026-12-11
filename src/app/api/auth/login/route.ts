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
import { verifyPassword } from "@/lib/password";

const loginSchema = z.object({
  email: z.string().email("请输入有效邮箱"),
  password: z.string().min(1, "请输入密码"),
  bindAnonHistory: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "登录信息有误" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const db = await getDb();
    const users = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email));
    const user = users[0];

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json({ error: "邮箱或密码不正确" }, { status: 401 });
    }

    const anonId = await getAnonId();
    if (parsed.data.bindAnonHistory !== false && anonId) {
      await bindAnonRecordsToUser(db, anonId, user.id);
    }

    await setUserSessionCookie(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        privacySettings: user.privacySettings,
      },
    });
  } catch {
    return NextResponse.json({ error: "登录失败" }, { status: 500 });
  }
}
