import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Clock, Info, Layers, ShieldAlert } from "lucide-react";
import { getDb } from "@/db";
import { getActorIdentity } from "@/lib/auth";
import {
  getActiveSessionForTest,
  getActorFavoriteTestIds,
  getTestDetailBySlug,
} from "@/lib/queries";
import { CATEGORY_LABELS } from "@/lib/utils";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { FavoriteToggleButton } from "@/components/FavoriteToggleButton";
import { ConsentStartForm } from "@/components/ConsentStartForm";

export const dynamic = "force-dynamic";

export default async function TestDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await getDb();
  const detail = await getTestDetailBySlug(db, slug);
  if (!detail) {
    notFound();
  }

  const actor = await getActorIdentity();
  const [favoriteIds, activeSession] = await Promise.all([
    getActorFavoriteTestIds(db, actor),
    getActiveSessionForTest(db, detail.test.id, actor),
  ]);

  const { test, activeVersion, dimensions, questionCount, evidence, references } =
    detail;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/tests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          返回测试中心
        </Link>
        <FavoriteToggleButton
          testId={test.id}
          initialFavorite={favoriteIds.includes(test.id)}
          showLabel
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-mist-100 px-2.5 py-0.5 text-xs font-medium text-navy-700">
                {CATEGORY_LABELS[test.category] || test.category}
              </span>
              <EvidenceBadge
                tier={test.evidenceTier}
                customText={test.evidenceBadgeText}
              />
              {activeVersion && (
                <span className="rounded border border-slate-200 px-2 py-0.5 text-xs text-slate-500">
                  版本 v{activeVersion.versionNumber}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-bold text-navy-900 sm:text-3xl">
              {test.title}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-slate-500">
              {test.subtitle}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              {test.description}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-mist-50/70 p-4">
              <div>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Layers className="h-3.5 w-3.5 text-mist-500" />
                  题量与维度
                </p>
                <p className="mt-1 text-sm font-semibold text-navy-900">
                  {questionCount} 题 / {dimensions.length} 维
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-mist-500" />
                  预计耗时
                </p>
                <p className="mt-1 text-sm font-semibold text-navy-900">
                  约 {test.estimatedMinutes} 分钟
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div>
              <h2 className="flex items-center gap-1.5 text-base font-semibold text-navy-900">
                <Info className="h-4 w-4 text-mist-500" />
                评估目的与理论基础
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                <strong className="text-navy-900">评估目的：</strong>
                {test.purpose}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                <strong className="text-navy-900">理论依据：</strong>
                {test.theoreticalBasis}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-sm font-semibold text-navy-900">
                覆盖评估维度（共 {dimensions.length} 项）
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {dimensions.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <p className="text-sm font-semibold text-navy-900">
                      {d.name}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {d.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-6">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-amber-950">
              <ShieldAlert className="h-4 w-4 text-amber-700" />
              科学局限与使用限制说明
            </h2>
            <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-amber-900">
              {test.limitations}
            </p>
            {evidence && (
              <div className="mt-4 grid gap-2 border-t border-amber-200/60 pt-3 text-xs text-amber-950 sm:grid-cols-2">
                <p>
                  <span className="font-semibold">内部一致性信度：</span>
                  {evidence.reliabilityCronbachAlpha}
                </p>
                <p>
                  <span className="font-semibold">常模状态：</span>
                  {evidence.normSource}
                </p>
              </div>
            )}
            <Link
              href="/science"
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-navy-700 underline underline-offset-2"
            >
              <BookOpen className="h-3.5 w-3.5" />
              在科学依据库查看完整测量学元数据与 {references.length} 篇文献出处
            </Link>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="sticky top-22 space-y-5">
            <ConsentStartForm
              testSlug={test.slug}
              activeSession={
                activeSession
                  ? {
                      id: activeSession.id,
                      currentIndex: activeSession.currentIndex,
                      elapsedSec: activeSession.elapsedSec,
                    }
                  : null
              }
            />

            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-600">
              <p className="font-semibold text-navy-900">数据隐私摘要</p>
              <p className="mt-1.5">{test.privacySummary}</p>
              <p className="mt-2 text-slate-500">适用群体：{test.targetAudience}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
