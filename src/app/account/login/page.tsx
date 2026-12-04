// MindScope V2.0 — login page (Stage 4). Auth.js Credentials.
// Registration is optional; anonymous use remains the default.
"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginUser } from "@/lib/auth-actions";

export default function LoginPage() {
  const [state, action] = useActionState(
    (_prev: { ok: boolean; error?: string }, fd: FormData) => loginUser(fd),
    { ok: false },
  );
  return (
    <div className="card" style={{ padding: 20, maxWidth: 480 }}>
      <h1 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 4px" }}>登录</h1>
      <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7 }}>
        登录仅用于查看历史报告与纵向对比；不登录也可以完成全部 13 套测评。
      </p>
      <form action={action} style={{ display: "grid", gap: 12, marginTop: 16 }}>
        <label style={{ display: "grid", gap: 4, fontSize: 14 }}>
          邮箱
          <input name="email" type="email" required autoComplete="email" className="input" />
        </label>
        <label style={{ display: "grid", gap: 4, fontSize: 14 }}>
          密码
          <input name="password" type="password" required autoComplete="current-password" className="input" />
        </label>
        {state.error && (
          <p role="alert" style={{ color: "var(--bad)", fontSize: 13.5, margin: 0 }}>
            {state.error}
          </p>
        )}
        <button type="submit" className="btn btn-primary">
          登录
        </button>
      </form>
      <p style={{ fontSize: 13.5, marginTop: 14 }}>
        还没有账号？<Link href="/account/register">注册</Link>
      </p>
    </div>
  );
}
