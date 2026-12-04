// MindScope V2.0 — register / login server actions (Stage 4).
// Registration stores only email + scrypt hash + self-declared age band
// (never a birth date or real name). Login is Auth.js Credentials;
// on success the current guest's sessions/results are claimed into
// the account (idempotent).
"use server";

import { z } from "zod";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";

const registerSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(8, "密码至少 8 位").max(128),
  ageBand: z.enum(["UNDER_14", "AGE_14_17", "AGE_18_24", "AGE_25_PLUS", "NOT_PROVIDED"]),
});

export async function registerUser(formData: FormData): Promise<{ ok: boolean; error?: string }> {
  const parsed = registerSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    ageBand: String(formData.get("ageBand") ?? "NOT_PROVIDED"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "输入无效" };
  // Under-14 registration requires explicit guardian consent (PIPL).
  if (parsed.data.ageBand === "UNDER_14" && formData.get("guardianConsent") !== "on") {
    return { ok: false, error: "未满 14 岁注册需要监护人知情同意，请勾选监护人同意。" };
  }
  const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) return { ok: false, error: "该邮箱已注册，请直接登录。" };
  const user = await db.user.create({
    data: {
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
      ageBand: parsed.data.ageBand,
    },
  });
  if (parsed.data.ageBand === "UNDER_14") {
    await db.consentRecord.create({
      data: { userId: user.id, type: "GUARDIAN_CONFIRMED", granted: true, policyVersion: "privacy-v1" },
    });
  }
  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/account",
    });
  } catch (e) {
    // signIn throws NEXT_REDIRECT on success — let Next.js handle it.
    // Guest claim runs idempotently on /account load.
    if (e instanceof AuthError) return { ok: false, error: "登录失败，请重试。" };
    throw e;
  }
  return { ok: true };
}

export async function logoutUser(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

export async function loginUser(formData: FormData): Promise<{ ok: boolean; error?: string }> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  try {
    await signIn("credentials", { email, password, redirectTo: "/account" });
  } catch (e) {
    if (e instanceof AuthError) return { ok: false, error: "邮箱或密码不正确。" };
    // Success path throws NEXT_REDIRECT; claim before the redirect lands
    // is handled idempotently on /account load as well.
    throw e;
  }
  return { ok: true };
}
