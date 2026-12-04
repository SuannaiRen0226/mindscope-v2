// MindScope V2.0 — registration page (Stage 4).
// Only email + password + self-declared age band are collected.
// Under-14 registration requires guardian consent (PIPL).
"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerUser } from "@/lib/auth-actions";

const AGE_BANDS = [
  { value: "UNDER_14", label: "14 岁以下" },
  { value: "AGE_14_17", label: "14–17 岁" },
  { value: "AGE_18_24", label: "18–24 岁" },
  { value: "AGE_25_PLUS", label: "25 岁以上" },
  { value: "NOT_PROVIDED", label: "不提供" },
];

export default function RegisterPage() {
  const [state, action] = useActionState(
    (_prev: { ok: boolean; error?: string }, fd: FormData) => registerUser(fd),
    { ok: false },
  );
  const [ageBand, setAgeBand] = useState("NOT_PROVIDED");
  return (
    <div className="card" style={{ padding: 20, maxWidth: 480 }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 4px" }}>注册</h1>
      <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7 }}>
        我们只收集邮箱与密码（密码以加盐哈希保存），以及你自愿提供的年龄段；不收集出生日期与真实姓名。
      </p>
      <form action={action} style={{ display: "grid", gap: 12, marginTop: 16 }}>
        <label style={{ display: "grid", gap: 4, fontSize: 14 }}>
          邮箱
          <input name="email" type="email" required autoComplete="email" className="input" />
        </label>
        <label style={{ display: "grid", gap: 4, fontSize: 14 }}>
          密码（至少 8 位）
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className="input" />
        </label>
        <label style={{ display: "grid", gap: 4, fontSize: 14 }}>
          年龄段
          <select
            name="ageBand"
            value={ageBand}
            onChange={(e) => setAgeBand(e.target.value)}
            className="input"
          >
            {AGE_BANDS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
        {ageBand === "UNDER_14" && (
          <label style={{ display: "flex", gap: 8, fontSize: 13.5, lineHeight: 1.7 }}>
            <input type="checkbox" name="guardianConsent" required />
            <span>
              我的监护人已知情并同意我注册使用 MindScope。未满 14 岁用户默认不参与任何脱敏研究数据收集。
            </span>
          </label>
        )}
        {state.error && (
          <p role="alert" style={{ color: "var(--bad)", fontSize: 13.5, margin: 0 }}>
            {state.error}
          </p>
        )}
        <button type="submit" className="btn btn-primary">
          注册并登录
        </button>
      </form>
      <p style={{ fontSize: 13.5, marginTop: 14 }}>
        已有账号？<Link href="/account/login">登录</Link>
      </p>
    </div>
  );
}
