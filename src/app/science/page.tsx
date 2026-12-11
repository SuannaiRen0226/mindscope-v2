import { BookOpen, ExternalLink, FlaskConical, Scale } from "lucide-react";
import { getDb } from "@/db";
import { listAllScienceEntries } from "@/lib/queries";
import { MIN_SAMPLE_N } from "@/lib/psychometrics/stats";
import { EVIDENCE_TIER_META } from "@/lib/utils";
import { EvidenceBadge } from "@/components/EvidenceBadge";

export const dynamic = "force-dynamic";

export default async function SciencePage() {
  const db = await getDb();
  const entries = await listAllScienceEntries(db);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6">
      <header className="border-b border-slate-200 pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-mist-100 px-3 py-1 text-xs font-medium text-navy-700">
          <FlaskConical className="h-3.5 w-3.5 text-mist-500" />
          Psychometric Transparency Registry
        </span>
        <h1 className="mt-3 text-2xl font-bold text-navy-900 sm:text-3xl">
          科学依据与心理测量学资料库
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          MindScope 公开列明所有测评工具的理论框架、版权授权状态、信效度检验进展及常模信息。凡未经大样本实证测算的指标，均如实标明「暂无经过验证的数据」或「待验证」，严禁虚构统计学参数。
        </p>
      </header>

      {/* 5级证据标签说明 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
          <Scale className="h-4 w-4 text-mist-500" />
          平台五级科学证据分类标准
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Object.entries(EVIDENCE_TIER_META).map(([key, meta]) => (
            <div
              key={key}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <EvidenceBadge tier={key} compact />
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {meta.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 各测评测量学元数据矩阵 */}
      <section className="space-y-8">
        {entries.map(({ test, evidence, references, completedSampleCount }) => (
          <article
            key={test.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <EvidenceBadge
                    tier={test.evidenceTier}
                    customText={test.evidenceBadgeText}
                  />
                  {evidence && (
                    <span className="rounded border border-slate-200 px-2 py-0.5 text-xs text-slate-500">
                      量表版本：{evidence.scaleVersion}
                    </span>
                  )}
                  <span className="rounded border border-mist-200 bg-mist-50 px-2 py-0.5 text-xs font-medium text-navy-700">
                    实时完成样本 N={completedSampleCount}（实证统计门槛 N≥{MIN_SAMPLE_N}
                    {completedSampleCount < MIN_SAMPLE_N ? " · 当前锁定不输出统计值" : " · 已达初步探索门槛"}）
                  </span>
                </div>
                <h2 className="mt-2.5 text-xl font-bold text-navy-900">
                  {test.title}
                </h2>
                <p className="text-xs text-slate-500">{test.subtitle}</p>
              </div>
            </div>

            {evidence && (
              <div className="mt-6 space-y-6">
                <div className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-xl bg-mist-50/60 p-4">
                    <p className="font-semibold text-slate-500">开发者 / 编制团队</p>
                    <p className="mt-1 text-navy-900">{evidence.developerOrTeam}</p>
                  </div>
                  <div className="rounded-xl bg-mist-50/60 p-4">
                    <p className="font-semibold text-slate-500">理论框架</p>
                    <p className="mt-1 text-navy-900">{evidence.theoreticalFramework}</p>
                  </div>
                  <div className="rounded-xl bg-mist-50/60 p-4">
                    <p className="font-semibold text-slate-500">原始文献 / 首次发表年份</p>
                    <p className="mt-1 text-navy-900">
                      {evidence.originalPublication}（{evidence.firstPublishedYear}）
                    </p>
                  </div>
                  <div className="rounded-xl bg-mist-50/60 p-4">
                    <p className="font-semibold text-slate-500">版权与授权状态</p>
                    <p className="mt-1 text-navy-900">{evidence.licenseStatus}</p>
                    <p className="mt-1 text-slate-500">{evidence.licenseNote}</p>
                  </div>
                  <div className="rounded-xl bg-mist-50/60 p-4">
                    <p className="font-semibold text-slate-500">适用年龄与群体</p>
                    <p className="mt-1 text-navy-900">
                      {evidence.targetAge} · {evidence.targetPopulation}
                    </p>
                  </div>
                  <div className="rounded-xl bg-mist-50/60 p-4">
                    <p className="font-semibold text-slate-500">计分方式摘要</p>
                    <p className="mt-1 text-navy-900">{evidence.scoringMethodSummary}</p>
                  </div>
                </div>

                {/* 信度与效度矩阵 */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="text-sm font-semibold text-navy-900">
                      信度检验状况（Reliability）
                    </h3>
                    <dl className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                        <dt className="text-slate-500">Cronbach&apos;s α</dt>
                        <dd className="text-right font-medium text-amber-800">
                          {evidence.reliabilityCronbachAlpha}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                        <dt className="text-slate-500">McDonald&apos;s ω</dt>
                        <dd className="text-right font-medium text-amber-800">
                          {evidence.reliabilityMcdonaldsOmega}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">重测信度</dt>
                        <dd className="text-right font-medium text-amber-800">
                          {evidence.testRetestReliability}
                        </dd>
                      </div>
                    </dl>
                    {evidence.reliabilityDetail.length > 0 && (
                      <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
                        {evidence.reliabilityDetail.map((d, i) => (
                          <p key={i}>
                            • <strong>{d.dimension}</strong> [{d.status}]：{d.value}（{d.note}）
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="text-sm font-semibold text-navy-900">
                      五项效度与常模状态（Validity & Norms）
                    </h3>
                    <dl className="mt-3 space-y-1.5 text-xs">
                      <div>
                        <dt className="inline font-semibold text-slate-600">内容效度：</dt>
                        <dd className="inline text-slate-700">{evidence.validityContent}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-600">结构效度：</dt>
                        <dd className="inline text-slate-700">{evidence.validityConstruct}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-600">聚合效度：</dt>
                        <dd className="inline text-slate-700">{evidence.validityConvergent}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-600">区分效度：</dt>
                        <dd className="inline text-slate-700">{evidence.validityDiscriminant}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-600">效标关联效度：</dt>
                        <dd className="inline text-slate-700">{evidence.validityCriterion}</dd>
                      </div>
                    </dl>
                    <div className="mt-3 rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600">
                      <p>
                        <strong>常模来源与样本：</strong>
                        {evidence.normSource}（样本量：{evidence.normSampleSize}）
                      </p>
                      <p className="mt-1">
                        <strong>语言文化适用：</strong>
                        {evidence.languageCulturalApplicability}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 参考文献 */}
            {references.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                  <BookOpen className="h-4 w-4 text-mist-500" />
                  权威理论参考文献（{references.length} 篇）
                </h3>
                <ul className="mt-3 space-y-2.5 text-xs text-slate-700">
                  {references.map((ref) => (
                    <li
                      key={ref.id}
                      className="rounded-lg border border-slate-100 bg-slate-50/70 p-3"
                    >
                      <p className="font-medium text-navy-900">{ref.citation}</p>
                      <p className="mt-1 text-slate-600">关联说明：{ref.relevanceNote}</p>
                      {ref.doiOrUrl && (
                        <a
                          href={ref.doiOrUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-mist-600 hover:underline"
                        >
                          {ref.doiOrUrl}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
