"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  LogIn,
  LogOut,
  Pencil,
  Shield,
  Trash2,
  UserPlus,
} from "lucide-react";
import type { DimensionScoreItem, RawSummaryData } from "@/types/assessment";
import { computeCompositeEvaluation } from "@/lib/scoring/composite";
import { formatDateTime } from "@/lib/utils";
import { CompositeProfileCard } from "./CompositeProfileCard";
import { HistoryComparisonChart } from "./ReportCharts";

export interface ProfileReportItem {
  resultId: string;
  sessionId: string;
  testId: string;
  testSlug: string;
  testTitle: string;
  category: string;
  versionNumber: number;
  rawSummary: RawSummaryData;
  dimensionScores: DimensionScoreItem[];
  createdAt: string | Date;
}

interface ProfileClientProps {
  initialUser: {
    id: string;
    email: string;
    displayName: string;
    role: "user" | "admin";
    privacySettings: {
      allowAnonymizedStats: boolean;
      retentionMode: "standard" | "minimal";
    };
  } | null;
  hasAnonSession: boolean;
  initialReports: ProfileReportItem[];
  favoriteTests: Array<{ id: string; slug: string; title: string; category: string }>;
}

const LINE_COLORS = ["#0F172A", "#3B6E8C", "#5B5EA6", "#059669"];

export function ProfileClient({
  initialUser,
  hasAnonSession,
  initialReports,
  favoriteTests,
}: ProfileClientProps) {
  const router = useRouter();
  const [user, setUser] = useState(initialUser);
  const [reports, setReports] = useState(initialReports);
  const [favorites, setFavorites] = useState(favoriteTests);

  // 登录 / 注册表单
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // 隐私设置
  const [allowAnonStats, setAllowAnonStats] = useState(
    initialUser?.privacySettings.allowAnonymizedStats ?? true
  );
  const [retentionMode, setRetentionMode] = useState<"standard" | "minimal">(
    initialUser?.privacySettings.retentionMode ?? "standard"
  );
  const [privacyMsg, setPrivacyMsg] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);

  // 轻量昵称修改
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(initialUser?.displayName ?? "");
  const [savingName, setSavingName] = useState(false);

  useEffect(() => {
    setUser(initialUser);
    setNameDraft(initialUser?.displayName ?? "");
    setAllowAnonStats(initialUser?.privacySettings.allowAnonymizedStats ?? true);
    setRetentionMode(initialUser?.privacySettings.retentionMode ?? "standard");
  }, [initialUser]);

  useEffect(() => {
    setReports(initialReports);
  }, [initialReports]);

  useEffect(() => {
    setFavorites(favoriteTests);
  }, [favoriteTests]);

  const compositeEvaluation = useMemo(
    () => computeCompositeEvaluation(reports),
    [reports]
  );

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint =
        authMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          authMode === "login"
            ? { email, password, bindAnonHistory: true }
            : { email, password, displayName }
        ),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: typeof initialUser;
      };
      if (!res.ok || !data.user) {
        setAuthError(data.error || "认证失败");
        return;
      }
      setUser(data.user);
      setAllowAnonStats(data.user.privacySettings.allowAnonymizedStats);
      setRetentionMode(data.user.privacySettings.retentionMode);
      router.refresh();
      const profRes = await fetch("/api/profile");
      if (profRes.ok) {
        const profData = (await profRes.json()) as {
          reports: ProfileReportItem[];
        };
        setReports(profData.reports);
      }
    } catch {
      setAuthError("网络请求异常");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setEditingName(false);
    router.refresh();
    const profRes = await fetch("/api/profile");
    if (profRes.ok) {
      const profData = (await profRes.json()) as {
        reports: ProfileReportItem[];
      };
      setReports(profData.reports);
    }
  }

  async function saveDisplayName(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (!trimmed || savingName) return;
    setSavingName(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: trimmed }),
      });
      if (res.ok) {
        const data = (await res.json()) as { user: typeof initialUser };
        if (data.user) setUser(data.user);
        setEditingName(false);
        router.refresh();
      }
    } finally {
      setSavingName(false);
    }
  }

  async function savePrivacySettings() {
    setPrivacyMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        privacySettings: {
          allowAnonymizedStats: allowAnonStats,
          retentionMode,
        },
      }),
    });
    setPrivacyMsg(res.ok ? "隐私设置已保存" : "保存失败，请确认登录状态");
  }

  async function deleteSingleResult(resultId: string) {
    const res = await fetch(`/api/profile/results/${resultId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setReports((prev) => prev.filter((r) => r.resultId !== resultId));
      router.refresh();
    }
  }

  async function handleClearAllData() {
    setClearingAll(true);
    try {
      const res = await fetch("/api/profile/all", { method: "DELETE" });
      if (res.ok) {
        setReports([]);
        setFavorites([]);
        setConfirmClearAll(false);
        router.refresh();
      }
    } finally {
      setClearingAll(false);
    }
  }

  async function removeFavorite(testId: string) {
    const res = await fetch(
      `/api/profile/favorites?testId=${encodeURIComponent(testId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setFavorites((prev) => prev.filter((f) => f.id !== testId));
    }
  }

  // 构建同测试不同时间历史对比折线图数据（至少2次记录才展示）
  const groupedForTrends = new Map<string, ProfileReportItem[]>();
  for (const r of reports) {
    const list = groupedForTrends.get(r.testSlug) ?? [];
    list.push(r);
    groupedForTrends.set(r.testSlug, list);
  }

  const trendCharts = Array.from(groupedForTrends.entries())
    .filter(([, list]) => list.length >= 2)
    .map(([slug, list]) => {
      const ascList = [...list].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const firstDims = ascList[0]?.dimensionScores.slice(0, 4) ?? [];
      const seriesKeys = firstDims.map((d, i) => ({
        key: d.code,
        label: d.shortName,
        color: LINE_COLORS[i % LINE_COLORS.length],
      }));
      const seriesData = ascList.map((item, idx) => {
        const row: Record<string, string | number> = {
          dateLabel: `#${idx + 1} ${new Date(item.createdAt).toLocaleDateString("zh-CN")}`,
        };
        for (const d of firstDims) {
          const found = item.dimensionScores.find((x) => x.code === d.code);
          row[d.code] = found?.normalizedScore ?? 0;
        }
        return row;
      });
      return {
        slug,
        title: `${ascList[0].testTitle} · 多次结果变化对比（前 4 个核心维度）`,
        seriesData,
        seriesKeys,
      };
    });

  return (
    <div className="space-y-8">
      {/* 账号卡片或登录注册卡片 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        {user ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              {editingName ? (
                <form
                  onSubmit={saveDisplayName}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-sm text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={savingName}
                    className="rounded-md bg-navy-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-navy-700 disabled:opacity-60"
                  >
                    {savingName ? "保存中..." : "保存"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingName(false);
                      setNameDraft(user.displayName);
                    }}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600"
                  >
                    取消
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-navy-900">
                    {user.displayName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(user.displayName);
                      setEditingName(true);
                    }}
                    title="修改显示昵称"
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-0.5 text-[11px] text-slate-500 hover:bg-mist-50 hover:text-navy-900"
                  >
                    <Pencil className="h-3 w-3" />
                    改名
                  </button>
                  <span className="rounded-full bg-mist-100 px-2.5 py-0.5 text-xs font-medium text-navy-700">
                    {user.role === "admin" ? "管理员" : "已注册用户"}
                  </span>
                </div>
              )}
              <p className="mt-1 text-xs text-slate-500">{user.email}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-medium text-white hover:bg-navy-700"
                >
                  进入后台管理系统
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-mist-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                退出登录
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-lg font-semibold text-navy-900">
                账号登录与匿名记录合并
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                您目前处于匿名访客模式{hasAnonSession ? "（已绑定当前浏览器匿名记录）" : ""}。注册或登录账号后，系统会自动将您在当前浏览器完成的匿名测评历史合并保留到您的个人账户中。
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError(null);
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium ${
                    authMode === "login"
                      ? "bg-navy-900 text-white"
                      : "border border-slate-200 text-slate-600"
                  }`}
                >
                  登录已有账号
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setAuthError(null);
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium ${
                    authMode === "register"
                      ? "bg-navy-900 text-white"
                      : "border border-slate-200 text-slate-600"
                  }`}
                >
                  注册新账号
                </button>
              </div>
            </div>

            <form
              onSubmit={handleAuthSubmit}
              className="space-y-3 lg:col-span-7"
            >
              {authMode === "register" && (
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    显示昵称
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="例如：林同学"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none"
                  />
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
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
              </div>

              {authError && (
                <p className="text-xs text-red-600">{authError}</p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white hover:bg-navy-700 disabled:opacity-60"
              >
                {authMode === "login" ? (
                  <LogIn className="h-4 w-4" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                {authLoading
                  ? "处理中..."
                  : authMode === "login"
                    ? "登录并同步历史记录"
                    : "注册并合并历史记录"}
              </button>
            </form>
          </div>
        )}
      </section>

      {/* 跨测评综合评分与个人每项评价 */}
      <CompositeProfileCard evaluation={compositeEvaluation} />

      {/* 历史变化对比折线图 */}
      {trendCharts.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-navy-900">
            跨时间结果变化对比
          </h2>
          {trendCharts.map((tc) => (
            <HistoryComparisonChart
              key={tc.slug}
              title={tc.title}
              seriesData={tc.seriesData}
              seriesKeys={tc.seriesKeys}
            />
          ))}
        </section>
      )}

      {/* 测试历史管理 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-navy-900">
            测评历史记录（{reports.length} 条）
          </h2>
          <Link
            href="/tests"
            className="text-xs font-medium text-navy-700 hover:underline"
          >
            新增测评 →
          </Link>
        </div>

        {reports.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
            暂无已完成的测评记录。
          </p>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.resultId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-navy-900">
                    {r.testTitle}
                    <span className="ml-2 text-xs font-normal text-slate-500">
                      v{r.versionNumber}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDateTime(r.createdAt)} ·{" "}
                    {r.rawSummary.screening
                      ? `筛查总分 ${r.rawSummary.screening.totalScore}/${r.rawSummary.screening.maxScore} 分`
                      : r.rawSummary.mbtiCode
                        ? `参考代码 ${r.rawSummary.mbtiCode}`
                        : r.rawSummary.overallAccuracyPercent !== undefined
                          ? `客观正确率 ${r.rawSummary.overallAccuracyPercent}%`
                          : `综合均分 ${r.rawSummary.overallPercent ?? 0} 分`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/reports/${r.sessionId}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-mist-50"
                  >
                    报告详情
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteSingleResult(r.resultId)}
                    title="删除该条记录"
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 我的收藏 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-navy-900">
          <Bookmark className="h-4 w-4 text-mist-500" />
          已收藏测评（{favorites.length}）
        </h2>
        {favorites.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            在首页或测试中心点击书签图标即可收藏感兴趣的工具。
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5"
              >
                <Link
                  href={`/tests/${fav.slug}`}
                  className="text-sm font-medium text-navy-900 hover:underline"
                >
                  {fav.title}
                </Link>
                <button
                  type="button"
                  onClick={() => removeFavorite(fav.id)}
                  className="text-xs text-slate-400 hover:text-red-600"
                >
                  移除
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 隐私保留设置与彻底清空个人数据 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 text-base font-semibold text-navy-900">
          <Shield className="h-4 w-4 text-mist-500" />
          数据隐私控制与彻底删除权
        </div>

        {user && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-mist-50/50 p-4 text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={allowAnonStats}
                onChange={(e) => setAllowAnonStats(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              允许将完全去标识化后的聚合完成频次用于平台量表质量改进（绝不含个人答题内容）
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="font-medium text-slate-700">保留策略：</span>
              <select
                value={retentionMode}
                onChange={(e) =>
                  setRetentionMode(e.target.value as "standard" | "minimal")
                }
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs"
              >
                <option value="standard">标准保留（支持历史多期变化对比）</option>
                <option value="minimal">极简留存（定期手动清理旧报告）</option>
              </select>
              <button
                type="button"
                onClick={savePrivacySettings}
                className="rounded-md bg-navy-900 px-3 py-1 text-xs font-medium text-white hover:bg-navy-700"
              >
                保存隐私偏好
              </button>
              {privacyMsg && (
                <span className="text-emerald-700">{privacyMsg}</span>
              )}
            </div>
          </div>
        )}

        <div className="rounded-xl border border-red-200 bg-red-50/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-red-900">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                一键清空所有个人测评数据
              </p>
              <p className="mt-1 text-xs text-red-800">
                将不可逆地永久删除您当前账号（及关联匿名会话）下的所有测评会话、答题明细、结果、AI 解读报告、收藏及知情同意记录。
              </p>
            </div>

            {!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                清空个人全部数据
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={clearingAll}
                  onClick={handleClearAllData}
                  className="rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                >
                  {clearingAll ? "正在彻底销毁..." : "确认永久清除"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600"
                >
                  取消
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
