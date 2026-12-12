import Link from "next/link";
import { ArrowRight, FileBarChart2 } from "lucide-react";
import { getDb } from "@/db";
import { getActorIdentity } from "@/lib/auth";
import { listActorReports } from "@/lib/queries";
import { computeCompositeEvaluation } from "@/lib/scoring/composite";
import { CATEGORY_LABELS, formatDateTime } from "@/lib/utils";
import { CompositeProfileCard } from "@/components/CompositeProfileCard";
import { EvidenceBadge } from "@/components/EvidenceBadge";

export const dynamic = "force-dynamic";

export default async function ReportsListPage() {
  const db = await getDb();
  const actor = await getActorIdentity();
  const reports = await listActorReports(db, actor);
  const compositeEvaluation = computeCompositeEvaluation(reports);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">
          我的测评报告与综合评分
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {actor.user
            ? `当前已登录账号：${actor.user.displayName}（以下为您的个人跨测评综合评价与全部历史报告）`
            : "当前处于匿名访客模式，报告与当前浏览器签名匿名会话绑定；登录后可永久合并保存并同步个人综合评分。"}
        </p>
      </div>

      <CompositeProfileCard
        evaluation={compositeEvaluation}
        showLoginHint={!actor.user}
      />

      {reports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <FileBarChart2 className="mx-auto h-8 w-8 text-slate-400" />
          <h2 className="mt-3 text-base font-semibold text-navy-900">
            暂无已完成的单次报告记录
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            从上方任意待测卡片或测试中心完成评估后，完整单次报告与综合评分会实时更新。
          </p>
          <Link
            href="/tests"
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-700"
          >
            前往测试中心
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-navy-900">
            全部单次测评历史记录（{reports.length} 份）
          </h2>
          {reports.map((item) => {
            const summaryBadge = item.rawSummary.screening
              ? `筛查总分 ${item.rawSummary.screening.totalScore}/${item.rawSummary.screening.maxScore}`
              : item.rawSummary.mbtiCode ||
                (item.rawSummary.overallAccuracyPercent !== undefined
                  ? `客观正确率 ${item.rawSummary.overallAccuracyPercent}%`
                  : item.rawSummary.overallPercent !== undefined
                    ? `综合均分 ${item.rawSummary.overallPercent} 分`
                    : "已完成");

            return (
              <div
                key={item.resultId}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-mist-300 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-mist-100 px-2 py-0.5 text-xs font-medium text-navy-700">
                      {CATEGORY_LABELS[item.category] || item.category}
                    </span>
                    <EvidenceBadge tier={item.evidenceTier} compact />
                    <span className="text-xs text-slate-400">
                      版本 v{item.versionNumber}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-navy-900">
                    {item.testTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    完成时间：{formatDateTime(item.createdAt)} · 答题数：
                    {item.rawSummary.answeredCount}/{item.rawSummary.totalQuestions}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-lg border border-mist-200 bg-mist-50 px-3 py-1.5 text-xs font-semibold text-navy-900">
                    {summaryBadge}
                  </span>
                  <Link
                    href={`/reports/${item.sessionId}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white hover:bg-navy-700"
                  >
                    查看报告
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
