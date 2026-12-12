"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, UserPlus, X } from "lucide-react";

export interface AuthModalUser {
  id: string;
  email: string;
  displayName: string;
  role: "user" | "admin";
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (user: AuthModalUser) => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { email, password, bindAnonHistory: true }
            : { email, password, displayName }
        ),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: AuthModalUser;
      };
      if (!res.ok || !data.user) {
        setErrorMsg(data.error || "操作失败，请检查账号或密码");
        return;
      }

      setPassword("");
      onSuccess?.(data.user);
      router.refresh();
      onClose();
    } catch {
      setErrorMsg("网络连接异常，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="auth-modal-title"
              className="text-lg font-bold text-navy-900"
            >
              {mode === "login" ? "登录 MindScope 账号" : "注册 MindScope 账号"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              登录或注册后将自动同步当前浏览器的匿名作答历史，并生成跨测评综合评分。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭登录窗口"
            className="rounded-lg p-1 text-slate-400 hover:bg-mist-50 hover:text-navy-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
            }}
            className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium ${
              mode === "login"
                ? "bg-navy-900 text-white"
                : "border border-slate-200 text-slate-600 hover:bg-mist-50"
            }`}
          >
            登录已有账号
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setErrorMsg(null);
            }}
            className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium ${
              mode === "register"
                ? "bg-navy-900 text-white"
                : "border border-slate-200 text-slate-600 hover:bg-mist-50"
            }`}
          >
            注册新账号
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-slate-700">
                显示昵称
              </label>
              <input
                type="text"
                required
                maxLength={40}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="例如：林同学"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700">
              邮箱地址
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              密码（至少 8 位）
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none"
            />
          </div>

          {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-navy-700 disabled:opacity-60"
          >
            {mode === "login" ? (
              <LogIn className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {loading
              ? "处理中..."
              : mode === "login"
                ? "登录并同步历史记录"
                : "注册并合并历史记录"}
          </button>
        </form>
      </div>
    </div>
  );
}
