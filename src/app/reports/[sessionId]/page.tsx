import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  HeartHandshake,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";
import { getDb } from "@/db";
import { canAccessRecord, getActorIdentity } from "@/lib/auth";
import { getFullReportBySessionId } from "@/lib/queries";
import { formatDateTime, formatDuration } from "@/lib/utils";
import { APP_RELEASE_LABEL } from "@/lib/version";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { PrintReportButton } from "@/components/PrintReportButton";
import { ReportActionsClient } from "@/components/ReportActionsClient";
import { ReportFeedbackCard } from "@/components/ReportFeedbackCard";
import { ReportShareCard } from "@/components/ReportShareCard";
import {
  CognitiveDifficultyChart,
  DimensionBarChart,
  DimensionRadarChart,
  EqComparisonChart,
  MbtiContinuumBars,
} from "@/components/ReportCharts";
import { ObjectiveReviewAccordion } from "@/components/ObjectiveReviewAccordion";

export const dynamic = "force-dynamic";

const SCENARIO_LABELS: Array<{
  key: keyof NonNullable<
    Awaited<ReturnType<typeof getFullReportBySessionId>>
  >["aiReport"] extends never
    ? never
    :
        | "learning"
        | "dailyLife"
        | "relationships"
        | "communication"
        | "decisionMaking"
        | "stressCoping";
  label: string;
}> = [
  { key: "learning", label: "学习与吸收方式" },
  { key: "dailyLife", label: "日常生活节奏" },
  { key: "relationships", label: "人际与亲密互动" },
  { key: "communication", label: "沟通协作风格" },
  { key: "decisionMaking", label: "决策权衡偏好" },
  { key: "stressCoping", label: "压力与逆境应对" },
];

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const db = await getDb();
  const actor = await getActorIdentity();
  const data = await getFullReportBySessionId(db, sessionId);

  if (!data) {
    notFound();
  }

  if (!canAccessRecord(data.session, actor)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8">
          <ShieldAlert className="mx-auto h-8 w-8 text-amber-600" />
          <h1 className="mt-3 text-xl font-semibold text-navy-900">
            无权访问该报告
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            该报告受个人隐私归属保护，仅限创建该会话的账号或当前浏览器匿名访客查看。
          </p>
          <Link
            href="/profile"
            className="mt-5 inline-flex rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-medium text-white"
          >
            前往个人中心登录
          </Link>
        </div>
      </div>
    );
  }

  const {
    session,
    result,
    test,
    version,
    aiReport,
    evidence,
    references,
    objectiveReviews,
    screeningReviews,
    feedback,
  } = data;
  const { rawSummary, dimensionScores, difficultyBreakdown, timingStats } =
    result;
  const isScreening =
    result.scoringModel === "screening_sum" || Boolean(rawSummary.screening);
  const isCognitive =
    !isScreening && (test.slug === "cognitive" || test.category === "cognitive");
  const isMbti =
    !isScreening && (test.slug === "mbti" || test.category === "mbti");
  const isBigFive =
    !isScreening &&
    !isCognitive &&
    !isMbti &&
    (test.slug === "bigfive" || test.category === "personality");
  const isEq = !isScreening && !isCognitive && !isMbti && !isBigFive;
  const screening = rawSummary.screening ?? null;
  const bigFiveSorted = [...dimensionScores].sort(
    (a, b) => b.normalizedScore - a.normalizedScore
  );
  const bigFiveAvg =
    dimensionScores.length > 0
      ? Math.round(
          dimensionScores.reduce((acc, d) => acc + d.normalizedScore, 0) /
            dimensionScores.length
        )
      : 0;
  const eqSjtCount = Math.round(rawSummary.totalQuestions / 2);
  const eqLikertCount = Math.max(0, rawSummary.totalQuestions - eqSjtCount);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      {/* 顶部操作条 */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/reports"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          返回报告列表
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <ReportActionsClient sessionId={sessionId} />
          <PrintReportButton />
        </div>
      </div>

      {!actor.user && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-mist-200 bg-mist-50/70 px-4 py-3 text-xs text-slate-700">
          <span>
            您当前处于匿名访客模式：登录后可将本份报告永久归档至个人账户，并纳入跨测评综合评分与多期变化追踪。
          </span>
          <Link
            href="/profile"
            className="shrink-0 font-semibold text-navy-700 hover:text-navy-900 hover:underline"
          >
            前往登录 / 个人综合画像 →
          </Link>
        </div>
      )}

      {/* PHQ-9 第 9 题自伤/轻生意念高优先级危机援助强提示 */}
      {isScreening && screening?.selfHarmFlag && (
        <section className="rounded-2xl border-2 border-red-300 bg-red-50 p-6 text-red-950">
          <div className="flex items-start gap-3">
            <PhoneCall className="mt-0.5 h-6 w-6 shrink-0 text-red-700" />
            <div className="space-y-2">
              <h2 className="text-base font-bold text-red-900">
                即时安全关怀与心理援助指引
              </h2>
              <p className="text-sm leading-relaxed">
                {screening.supportNotice}
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
                <span className="rounded-md bg-red-700 px-3 py-1.5 text-white">
                  全国统一 24 小时心理援助热线：12356
                </span>
                <span className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-red-900">
                  请立即联系信任的亲友 / 监护人或当地医院心理科
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 报告封面头 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <EvidenceBadge
            tier={test.evidenceTier}
            customText={test.evidenceBadgeText}
          />
          <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-600">
            测评版本 v{version.versionNumber}
          </span>
          <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-600">
            完成日期：{formatDateTime(session.completedAt || result.createdAt)}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-navy-900 sm:text-3xl">
          {test.title} · 个人分析报告
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">{test.subtitle}</p>

        {/* 核心指标概览 */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {isCognitive && (
            <>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">客观任务总体正确率</p>
                <p className="mt-1 text-2xl font-bold text-navy-900">
                  {rawSummary.overallAccuracyPercent ?? 0}%
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  答对 {rawSummary.totalCorrect ?? 0} /{" "}
                  {rawSummary.totalQuestions} 题（非标准 IQ）
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">总用时与平均单题用时</p>
                <p className="mt-1 text-2xl font-bold text-navy-900">
                  {formatDuration(timingStats?.totalElapsedSec ?? 0)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  平均每题 {timingStats?.averageSecPerQuestion ?? 0} 秒
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">单题操作耗时区间</p>
                <p className="mt-1 text-lg font-semibold text-navy-900">
                  {timingStats?.fastestSec ?? "—"}s ~{" "}
                  {timingStats?.slowestSec ?? "—"}s
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  不含工作记忆呈现倒计时
                </p>
              </div>
            </>
          )}

          {isEq && (
            <>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">五维综合内部尺度</p>
                <p className="mt-1 text-2xl font-bold text-navy-900">
                  {rawSummary.overallPercent ?? 0} 分
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  内部加权尺度（非标准化 EQ）
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">
                  客观情境任务（SJT {eqSjtCount}题）
                </p>
                <p className="mt-1 text-2xl font-bold text-navy-900">
                  {rawSummary.objectiveVsSubjectiveGap?.objectivePercent ?? 0}%
                </p>
                <p className="mt-1 text-xs text-slate-600">策略识别准确率</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">
                  主观自我评估（Likert {eqLikertCount}题）
                </p>
                <p className="mt-1 text-2xl font-bold text-navy-900">
                  {rawSummary.objectiveVsSubjectiveGap?.subjectivePercent ?? 0}%
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  主客观差值：
                  {rawSummary.objectiveVsSubjectiveGap
                    ? rawSummary.objectiveVsSubjectiveGap.gapPoints >= 0
                      ? `+${rawSummary.objectiveVsSubjectiveGap.gapPoints}`
                      : rawSummary.objectiveVsSubjectiveGap.gapPoints
                    : 0}{" "}
                  分
                </p>
              </div>
            </>
          )}

          {isBigFive && (
            <>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">显著特质前两位</p>
                <p className="mt-1 text-xl font-bold text-navy-900">
                  {bigFiveSorted
                    .slice(0, 2)
                    .map((d) => d.shortName)
                    .join(" · ") || "—"}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {bigFiveSorted[0]
                    ? `最高「${bigFiveSorted[0].shortName}」${bigFiveSorted[0].normalizedScore} 分`
                    : "五维连续特质光谱"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">五维内部尺度均分</p>
                <p className="mt-1 text-2xl font-bold text-navy-900">
                  {bigFiveAvg} 分
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  各维度 0–100 连续谱，无优劣定性标签
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">完成题数与作答耗时</p>
                <p className="mt-1 text-2xl font-bold text-navy-900">
                  {formatDuration(timingStats?.totalElapsedSec ?? 0)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  完成 {rawSummary.answeredCount} / {rawSummary.totalQuestions} 题
                </p>
              </div>
            </>
          )}

          {isMbti && (
            <>
              <div className="rounded-xl border border-accent-purple/30 bg-accent-purpleSoft/50 p-4">
                <p className="text-xs text-slate-600">参考连续偏好倾向</p>
                <p className="mt-1 text-2xl font-bold tracking-widest text-navy-900">
                  {rawSummary.mbtiCode || "—"}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  非官方探索代码，不代表能力高低
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">中间不确定带（45%–55%）</p>
                <p className="mt-1 text-lg font-bold text-navy-900">
                  {rawSummary.mbtiUncertainAxes &&
                  rawSummary.mbtiUncertainAxes.length > 0
                    ? rawSummary.mbtiUncertainAxes.join(" · ")
                    : "无（四轴均超出临界区）"}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  处于中间地带表示双向调适弹性较高
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">完成题量与用时</p>
                <p className="mt-1 text-lg font-semibold text-navy-900">
                  {rawSummary.answeredCount}/{rawSummary.totalQuestions} 题
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  总用时 {formatDuration(timingStats?.totalElapsedSec ?? 0)}
                </p>
              </div>
            </>
          )}
          {isScreening && screening && (
            <>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">量表总分</p>
                <p className="mt-1 text-2xl font-bold text-navy-900">
                  {screening.totalScore} / {screening.maxScore} 分
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {screening.timeframeLabel}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">文献提示参考区间</p>
                <p className="mt-1 text-base font-bold text-navy-900">
                  {screening.referenceBand ?? "无公认临床分界（仅报总分）"}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  筛查不是临床诊断，不可据此确诊或排除疾病
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-mist-50/70 p-4">
                <p className="text-xs text-slate-500">完成题量与用时</p>
                <p className="mt-1 text-lg font-semibold text-navy-900">
                  {rawSummary.answeredCount}/{rawSummary.totalQuestions} 题
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  总用时 {formatDuration(timingStats?.totalElapsedSec ?? 0)}
                </p>
              </div>
            </>
          )}
        </div>

        {/* 显著科学边界与置信提醒 */}
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
          <p className="font-semibold">科学解释边界与测量说明：</p>
          <p className="mt-1">{result.interpretationScope}</p>
          <p className="mt-1">{result.normativeNote}</p>
          <p className="mt-1 font-medium">{result.confidenceNote}</p>
        </div>
      </section>

      <ReportShareCard
        testSlug={test.slug}
        testTitle={test.title}
        versionNumber={version.versionNumber}
        rawSummary={rawSummary}
        dimensionScores={dimensionScores}
      />

      {/* 多维数据图表面板 */}
      {isScreening && screening ? (
        <section className="print-break-inside-avoid space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-navy-900">
                筛查总分刻度与说明
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {screening.referenceBandNote}
              </p>
            </div>
            <span className="rounded-full bg-mist-100 px-3 py-1 text-xs font-semibold text-navy-900">
              {screening.totalScore} / {screening.maxScore} 分
            </span>
          </div>

          <div className="space-y-2">
            <div className="h-3 w-full overflow-hidden rounded-full bg-mist-100">
              <div
                className="h-full rounded-full bg-navy-700 transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round(
                      (screening.totalScore / Math.max(screening.maxScore, 1)) *
                        100
                    )
                  )}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>0 分</span>
              <span>满分 {screening.maxScore} 分</span>
            </div>
          </div>

          {!screening.selfHarmFlag && (
            <div className="flex items-start gap-2.5 rounded-xl border border-mist-200 bg-mist-50/70 p-4 text-xs leading-relaxed text-navy-900">
              <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-mist-600" />
              <p>{screening.supportNotice}</p>
            </div>
          )}

          {screeningReviews.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-sm font-semibold text-navy-900">
                逐题自评作答回顾（共 {screeningReviews.length} 题）
              </h3>
              <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {screeningReviews.map((item) => (
                  <div
                    key={item.questionId}
                    className="flex flex-col justify-between gap-2 px-4 py-3 text-xs sm:flex-row sm:items-center"
                  >
                    <p className="text-slate-700">
                      <span className="mr-1.5 font-semibold text-navy-900">
                        {item.order}.
                      </span>
                      {item.prompt}
                      {item.reverseScored && (
                        <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                          反向计分项
                        </span>
                      )}
                    </p>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded bg-mist-100 px-2 py-0.5 font-medium text-navy-900">
                        {item.selectedText}
                      </span>
                      <span className="text-slate-500">
                        计 {item.effectiveScore} 分
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : isMbti ? (
        <section className="print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-navy-900">
            四组双极维度连续分布光谱
          </h2>
          <p className="mt-1 mb-5 text-xs text-slate-500">
            虚线阴影带代表 45%–55% 中间均衡不确定区；越靠近两端说明在日常情境中该侧倾向越突出。
          </p>
          <MbtiContinuumBars dimensions={dimensionScores} />
        </section>
      ) : (
        <section className="print-break-inside-avoid grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-navy-900">
              多维能力 / 特征轮廓雷达图
            </h2>
            <p className="mt-1 mb-3 text-xs text-slate-500">
              内部维度尺度（0–100，非人群常模百分位）
            </p>
            <DimensionRadarChart dimensions={dimensionScores} />
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-navy-900">
              各维度内部尺度对照条形图
            </h2>
            <p className="mt-1 mb-3 text-xs text-slate-500">
              直观对比自身在不同子维度的相对强弱分布
            </p>
            <DimensionBarChart dimensions={dimensionScores} />
          </div>
        </section>
      )}

      {/* 认知专项：难度梯度分析 */}
      {isCognitive && difficultyBreakdown && (
        <section className="print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-navy-900">
            难度梯度表现剖析（基础 / 中等 / 高难）
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {timingStats?.notice}
          </p>
          <div className="mt-5 grid items-center gap-6 md:grid-cols-2">
            <CognitiveDifficultyChart breakdown={difficultyBreakdown} />
            <div className="space-y-3">
              {difficultyBreakdown.map((b) => (
                <div
                  key={b.difficulty}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      {b.label}
                    </p>
                    <p className="text-xs text-slate-500">
                      答对 {b.correct} / {b.total} 题
                    </p>
                  </div>
                  <span className="text-lg font-bold text-navy-900">
                    {b.accuracyPercent}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 情商专项：主客观对比分析 */}
      {isEq && rawSummary.objectiveVsSubjectiveGap && (
        <section className="print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-navy-900">
            客观情境判断（SJT）与主观自评对比剖析
          </h2>
          <p className="mt-2 rounded-lg border border-mist-200 bg-mist-50 px-4 py-3 text-xs leading-relaxed text-navy-900">
            {rawSummary.objectiveVsSubjectiveGap.note}
          </p>
          <div className="mt-5">
            <EqComparisonChart dimensions={dimensionScores} />
          </div>
        </section>
      )}

      {/* 8 段式深度分析报告 */}
      {aiReport && (
        <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-bold text-navy-900">
                八维结构化深度解读
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                严格遵循“不改写原始分、不使用绝对诊断断言、区分代表什么与不代表什么”准则
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600">
              <Cpu className="h-3.5 w-3.5 text-mist-500" />
              {aiReport.provider === "external_llm"
                ? `AI 协同解析 (${aiReport.modelName})`
                : "确定性规则解析引擎（未改动原始分）"}
            </span>
          </div>

          {/* 1. 综合概述 */}
          <div>
            <h3 className="text-base font-semibold text-navy-900">
              1. 综合特征概述
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {aiReport.sections.overview}
            </p>
          </div>

          {/* 2. 逐维度解读（代表什么 / 不代表什么） */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-base font-semibold text-navy-900">
              2. 逐维度解读（事实含义与推论边界）
            </h3>
            <div className="mt-3 space-y-3">
              {aiReport.sections.dimensionAnalyses.map((item) => (
                <div
                  key={item.dimensionCode}
                  className="print-break-inside-avoid rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <p className="text-sm font-semibold text-navy-900">
                    {item.dimensionName}
                  </p>
                  <div className="mt-2 grid gap-3 text-xs leading-relaxed sm:grid-cols-2">
                    <div className="rounded-lg bg-white p-3">
                      <span className="font-semibold text-navy-700">
                        本次表现倾向说明了什么：
                      </span>
                      <p className="mt-1 text-slate-700">{item.whatItSuggests}</p>
                    </div>
                    <div className="rounded-lg bg-white p-3">
                      <span className="font-semibold text-amber-800">
                        请勿过度外推（不代表什么）：
                      </span>
                      <p className="mt-1 text-slate-600">
                        {item.whatItDoesNotMean}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. 跨维度联系 */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-base font-semibold text-navy-900">
              3. 跨维度联动机制
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
              {aiReport.sections.crossDimensionLinks.map((link, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mist-500" />
                  <span className="leading-relaxed">{link}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 4 & 5. 优势与潜在盲点 */}
          <div className="grid gap-5 border-t border-slate-100 pt-5 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-950">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                4. 相对优势与资源支点
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-emerald-950">
                {aiReport.sections.strengths.map((s, idx) => (
                  <li key={idx}>• {s}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-4">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-amber-950">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                5. 潜在盲点与提醒
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-amber-950">
                {aiReport.sections.potentialBlindSpots.map((b, idx) => (
                  <li key={idx}>• {b}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 6. 六大场景现实表现 */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-base font-semibold text-navy-900">
              6. 六大日常现实场景映射
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SCENARIO_LABELS.map(({ key, label }) => (
                <div
                  key={key}
                  className="print-break-inside-avoid rounded-xl border border-slate-200 bg-mist-50/40 p-3.5"
                >
                  <p className="text-xs font-semibold text-navy-900">{label}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {aiReport.sections.realLifeManifestations[key]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 7. 可执行建议 */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-base font-semibold text-navy-900">
              7. 可执行改进建议
            </h3>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {aiReport.sections.developmentSuggestions.map((sug, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <p className="text-xs font-semibold text-mist-600">
                    目标：{sug.target}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {sug.action}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 8. 科学局限性与安全提示 */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-base font-semibold text-navy-900">
              8. 科学局限与伦理提醒
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {aiReport.sections.scientificLimitations}
            </p>
            <ul className="mt-2 space-y-1 text-[11px] text-slate-500">
              {aiReport.safetyNotices.map((n, idx) => (
                <li key={idx}>· {n}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 客观任务逐题解析（仅认知客观题与情商 SJT 展示） */}
      {objectiveReviews.length > 0 && (
        <ObjectiveReviewAccordion
          reviews={objectiveReviews}
          title={
            isCognitive
              ? `认知客观任务逐题解析（共 ${objectiveReviews.length} 题）`
              : `情商客观情境判断（SJT）逐题解析（共 ${objectiveReviews.length} 题）`
          }
        />
      )}

      <ReportFeedbackCard
        sessionId={sessionId}
        testTitle={test.title}
        initialFeedback={feedback}
      />

      {/* 心理测量学元数据面板 */}
      {evidence && (
        <section className="print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <BookOpen className="h-4 w-4 text-mist-500" />
              心理测量学元数据与文献溯源
            </h2>
            <Link
              href="/science"
              className="no-print text-xs font-medium text-navy-700 hover:underline"
            >
              查看科学依据总库 →
            </Link>
          </div>

          <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-semibold text-slate-500">开发与理论框架</dt>
              <dd className="mt-1 text-navy-900">
                {evidence.developerOrTeam}（{evidence.theoreticalFramework}）
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-semibold text-slate-500">授权与开发性质</dt>
              <dd className="mt-1 text-navy-900">{evidence.licenseStatus}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-semibold text-slate-500">信度状态（Alpha / Omega）</dt>
              <dd className="mt-1 text-navy-900">
                {evidence.reliabilityCronbachAlpha}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <dt className="font-semibold text-slate-500">常模参考状态</dt>
              <dd className="mt-1 text-navy-900">{evidence.normSource}</dd>
            </div>
          </dl>

          {references.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold text-slate-500">参考文献：</p>
              <ul className="mt-1.5 space-y-1 text-[11px] text-slate-600">
                {references.map((r) => (
                  <li key={r.id}>• {r.citation}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              评分模型：{result.scoringModel} · 平台版本 {APP_RELEASE_LABEL}
            </span>
            <span>会话标识：{session.id}</span>
          </div>
        </section>
      )}
    </div>
  );
}
