import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  PhoneCall,
  Sparkles,
} from "lucide-react";
import type { CompositeEvaluation } from "@/lib/scoring/composite";
import { cn } from "@/lib/utils";

interface CompositeProfileCardProps {
  evaluation: CompositeEvaluation;
  showLoginHint?: boolean;
}

export function CompositeProfileCard({
  evaluation,
  showLoginHint = false,
}: CompositeProfileCardProps) {
  const {
    completedCount,
    totalTests,
    completionPercent,
    cognitiveIndex,
    eqIndex,
    wellbeingIndex,
    personalityTags,
    overallCompositeScore,
    overallGradeLabel,
    selfHarmAttention,
    itemEvaluations,
    overallEvaluation,
  } = evaluation;

  return (
    <div className="space-y-6">
      {/* 综合评分与四维画像总览 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2.5 lg:max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-mist-100 px-2.5 py-0.5 text-xs font-medium text-navy-900">
                <Sparkles className="h-3.5 w-3.5 text-accent-purple" />
                跨测评综合评分与个人画像
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-navy-700">
                已完成 {completedCount} / {totalTests} 项（{completionPercent}%）
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              {overallCompositeScore !== null ? (
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight text-navy-900">
                    {overallCompositeScore}
                  </span>
                  <span className="text-sm text-slate-500">/ 100</span>
                </div>
              ) : (
                <span className="text-2xl font-bold text-navy-900">
                  {overallGradeLabel}
                </span>
              )}
              <span
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-semibold",
                  selfHarmAttention
                    ? "bg-red-50 text-red-700"
                    : overallCompositeScore !== null && overallCompositeScore >= 65
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-mist-100 text-navy-900"
                )}
              >
                {overallGradeLabel}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              {overallEvaluation.headline}
            </p>
          </div>

          {/* 四个分域参考快览 */}
          <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[440px]">
            <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-3">
              <p className="text-[11px] text-slate-500">思维认知</p>
              <p className="mt-1 text-lg font-bold text-navy-900">
                {cognitiveIndex !== null ? `${cognitiveIndex}%` : "待测"}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-3">
              <p className="text-[11px] text-slate-500">情绪能力</p>
              <p className="mt-1 text-lg font-bold text-navy-900">
                {eqIndex !== null ? `${eqIndex} 分` : "待测"}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-3">
              <p className="text-[11px] text-slate-500">情绪平稳度</p>
              <p className="mt-1 text-lg font-bold text-navy-900">
                {wellbeingIndex !== null ? `${wellbeingIndex} 分` : "待测"}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-3">
              <p className="text-[11px] text-slate-500">人格特征</p>
              <p className="mt-1 truncate text-sm font-bold text-navy-900">
                {personalityTags[0] || "待测"}
              </p>
              {personalityTags[1] && (
                <p className="mt-0.5 truncate text-[10px] text-slate-500">
                  {personalityTags.slice(1).join(" · ")}
                </p>
              )}
            </div>
          </div>
        </div>

        {showLoginHint && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-mist-200 bg-mist-50/70 px-4 py-3 text-xs text-slate-700">
            <span>
              当前为浏览器匿名会话：登录或注册账号后，已完成的评分与反馈将自动同步并永久归档到个人名下。
            </span>
            <Link
              href="/profile"
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-navy-900 px-3 py-1.5 font-medium text-white hover:bg-navy-700"
            >
              前往登录 / 注册
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {selfHarmAttention && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-xs leading-relaxed text-red-950">
            <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
            <div>
              <p className="font-bold text-red-900">
                安全关怀优先提醒（24 小时心理援助热线：12356）
              </p>
              <p className="mt-1">
                您最近的 PHQ-9 第 9 题提示存在近期困扰或自我伤害念头，请务必及时拨打全国统一心理援助热线 12356，并与可信赖的亲友或专业心理科取得联系。
              </p>
            </div>
          </div>
        )}

        {/* 综合优势与注意事项（仅当存在已完成测评时渲染，避免 0/7 空态渲染空壳框） */}
        {completedCount > 0 && (
          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-navy-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                综合优势与特征亮点
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                {overallEvaluation.strengths.length > 0 ? (
                  overallEvaluation.strengths.map((s, idx) => (
                    <li key={idx}>• {s}</li>
                  ))
                ) : (
                  <li>• 已完成项目记录已存档，继续补全跨板块测评后可提炼更多对照亮点。</li>
                )}
              </ul>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-navy-900">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                关注重点与平衡建议
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                {overallEvaluation.watchouts.length > 0 ? (
                  overallEvaluation.watchouts.map((w, idx) => (
                    <li key={idx}>• {w}</li>
                  ))
                ) : (
                  <li>• 已测项目暂未提示明显压力失衡或高风险信号，建议维持规律节律并定期复测。</li>
                )}
              </ul>
            </div>
          </div>
        )}

        {/* 建议继续补测 */}
        {overallEvaluation.nextRecommendations.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-slate-500">建议补充测评：</span>
            {overallEvaluation.nextRecommendations.map((rec) => (
              <Link
                key={rec.slug}
                href={`/tests/${rec.slug}`}
                title={rec.reason}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-navy-700 hover:border-mist-300 hover:bg-mist-50"
              >
                <Compass className="h-3 w-3 text-mist-500" />
                {rec.title}
              </Link>
            ))}
          </div>
        )}

        <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-400">
          {overallEvaluation.methodologyNote}
        </p>
      </section>

      {/* 每项测评独立评分与评价网格 */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-navy-900">
            各项目独立评分与评价（{completedCount} / {totalTests}）
          </h2>
          <span className="text-xs text-slate-500">
            同一项目多次作答按最新结果计入综合画像
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {itemEvaluations.map((item) => {
            const completed = item.status === "completed";
            return (
              <div
                key={item.slug}
                className={cn(
                  "flex flex-col justify-between rounded-2xl p-5 transition-colors",
                  completed
                    ? "border border-slate-200 bg-white"
                    : "border border-dashed border-slate-300 bg-slate-50/50"
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-mist-100 px-2 py-0.5 text-[11px] font-medium text-navy-700">
                      {item.section}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px]">
                      {item.attemptCount > 1 && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
                          已测 {item.attemptCount} 次
                        </span>
                      )}
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 font-medium",
                          item.selfHarmFlag
                            ? "bg-red-50 text-red-700"
                            : completed
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-slate-100 text-slate-500"
                        )}
                      >
                        {item.ratingLabel}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-navy-900">
                      {item.title}
                    </h3>
                    <div className="mt-1.5 flex items-baseline justify-between gap-2">
                      <span
                        className={cn(
                          "text-xl font-bold",
                          completed ? "text-navy-900" : "text-slate-400"
                        )}
                      >
                        {item.displayScore}
                      </span>
                      <span className="truncate text-[11px] text-slate-500">
                        {item.subLabel}
                      </span>
                    </div>
                  </div>

                  {completed && item.normalizedIndex !== null && (
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-mist-100">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          item.selfHarmFlag ? "bg-red-600" : "bg-navy-700"
                        )}
                        style={{
                          width: `${Math.max(4, Math.min(100, item.normalizedIndex))}%`,
                        }}
                      />
                    </div>
                  )}

                  <p className="text-xs leading-relaxed text-slate-600">
                    {item.oneLineSummary}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="text-[11px] text-slate-400">
                    {item.latestCompletedAt
                      ? `最近：${item.latestCompletedAt.slice(0, 10)}`
                      : "尚未完成"}
                  </span>
                  {completed && item.latestSessionId ? (
                    <Link
                      href={`/reports/${item.latestSessionId}`}
                      className="inline-flex items-center gap-1 font-medium text-navy-700 hover:text-navy-900"
                    >
                      查看报告
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <Link
                      href={`/tests/${item.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-navy-700 hover:text-navy-900"
                    >
                      去测评
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
