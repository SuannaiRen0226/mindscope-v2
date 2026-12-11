"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";

export function AdminLoginGate({ currentEmail }: { currentEmail?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, bindAnonHistory: false }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: { role?: string };
      };
      if (!res.ok) {
        setError(data.error || "登录失败");
        return;
      }
      if (data.user?.role !== "admin") {
        setError("当前账号不具备管理员权限");
        return;
      }
      router.refresh();
    } catch {
      setError("网络请求异常");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="flex items-center gap-2 text-navy-900">
          <ShieldCheck className="h-5 w-5 text-mist-500" />
          <h1 className="text-xl font-bold">教研后台管理系统</h1>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          此区域仅限授权管理员访问。用于维护测评版本、题目权重与反向计分规则、心理测量学证据及参考文献。
        </p>
        {currentEmail && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            当前已登录账号（{currentEmail}）为普通用户，请切换管理员账号登录。
          </p>
        )}

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              管理员邮箱
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mindscope.local"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              管理员密码
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入管理员密码"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none"
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-navy-700 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? "正在验证权限..." : "登录后台控制台"}
          </button>
        </form>
      </div>
    </div>
  );
}
