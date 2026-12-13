import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Brain,
  Clock,
  Compass,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getDb } from "@/db";
import { getActorIdentity } from "@/lib/auth";
import { getActorFavoriteTestIds, listPublishedTests } from "@/lib/queries";
import {
  FEATURED_SLUGS,
  PLATFORM_SECTIONS,
  getSectionForCategory,
} from "@/lib/sections";
import { APP_RELEASE_LABEL } from "@/lib/version";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { FavoriteToggleButton } from "@/components/FavoriteToggleButton";

export const dynamic = "force-dynamic";

function getCategoryIcon(category: string) {
  if (category === "cognitive") return Brain;
  if (category === "emotional") return HeartHandshake;
  if (category === "screening") return Activity;
  return Compass;
}

export default async function HomePage() {
  const db = await getDb();
  const actor = await getActorIdentity();
  const [tests, favoriteIds] = await Promise.all([
    listPublishedTests(db),
    getActorFavoriteTestIds(db, actor),
  ]);

  const totalQuestions = tests.reduce((acc, t) => acc + t.questionCount, 0);
  const bySlug = new Map(tests.map((t) => [t.slug, t]));
  const featuredTests = FEATURED_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (item): item is NonNullable<typeof item> => Boolean(item)
  );

  return (
    <div>
      {/* Hero */}
      <section className="hero-surface border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-mist-200 bg-mist-100 px-3 py-1 text-xs font-medium text-navy-700">
                <ShieldCheck className="h-3.5 w-3.5 text-mist-500" />
                MindScope {APP_RELEASE_LABEL} · 确定性计分与洗牌 · 透明标注测量边界
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl lg:text-[2.6rem] lg:leading-tight">
                探索认知、人格与情绪的科学坐标
              </h1>
              <p className="mt-1.5 text-sm font-medium tracking-wide text-mist-600">
                Discover Your Mind. Understand Yourself.
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                内置 {tests.length} 套精选测评（共 {totalQuestions}{" "}
                题），划分「思维与认知」「人格偏好」「情绪与状态」三大板块。匿名可用、断点续答、答题零维度剧透；全部得分由确定性算法计算，不编造常模与信效度，筛查工具仅作觉察参考、不是临床诊断。
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/tests"
                  className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-700"
                >
                  进入测试中心
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/science"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-navy-900 transition-colors hover:bg-mist-50"
                >
                  <BookOpen className="h-4 w-4 text-mist-500" />
                  查阅科学依据库
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 rounded-lg border border-mist-200 bg-mist-50 px-5 py-2.5 text-sm font-medium text-navy-900 transition-colors hover:bg-mist-100"
                >
                  {actor.user ? "查看我的综合画像" : "登录保存 / 综合画像"}
                  <ArrowRight className="h-4 w-4 text-mist-500" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <span className="text-xs font-semibold text-navy-900">
                    三大主题板块 · {tests.length} 套 / {totalQuestions} 题
                  </span>
                  <Link
                    href="/tests"
                    className="text-xs font-medium text-navy-700 hover:text-navy-900"
                  >
                    全部测评 →
                  </Link>
                </div>
                <div className="space-y-2.5">
                  {PLATFORM_SECTIONS.map((sec) => {
                    const secTests = tests.filter(
                      (t) => getSectionForCategory(t.category).id === sec.id
                    );
                    const secQCount = secTests.reduce(
                      (acc, t) => acc + t.questionCount,
                      0
                    );
                    return (
                      <a
                        key={sec.id}
                        href={`#section-${sec.id}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 transition-colors hover:border-mist-300 hover:bg-mist-50"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-navy-900">
                            {sec.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {secTests.map((t) => t.title).join(" · ")}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-navy-700 shadow-2xs">
                          {secTests.length} 套 · {secQCount} 题
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 核心与热门直达 */}
      {featuredTests.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-6 sm:px-6">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-semibold text-navy-900 sm:text-2xl">
                <Sparkles className="h-5 w-5 text-accent-purple" />
                核心与热门测评
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                高频直达入口：覆盖 MBTI 连续偏好、大五人格（IPIP-50）、8 维认知任务与 PHQ-9 情绪筛查。
              </p>
            </div>
            <Link
              href="/tests"
              className="text-sm font-medium text-navy-700 hover:text-navy-900"
            >
              搜索或筛选全部 →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredTests.map((t) => {
              const Icon = getCategoryIcon(t.category);
              const section = getSectionForCategory(t.category);
              return (
                <article
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-colors hover:border-mist-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mist-100 text-navy-700">
                        <Icon className="h-4 w-4" />
                      </div>
                      <FavoriteToggleButton
                        testId={t.id}
                        initialFavorite={favoriteIds.includes(t.id)}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-accent-purpleSoft px-2 py-0.5 text-[11px] font-medium text-accent-purple">
                        {section.name}
                      </span>
                      <EvidenceBadge
                        tier={t.evidenceTier}
                        customText={t.evidenceBadgeText}
                        compact
                      />
                    </div>
                    <h3 className="mt-2.5 text-base font-semibold text-navy-900">
                      {t.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {t.description}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        约 {t.estimatedMinutes} 分钟 · {t.questionCount} 题
                      </span>
                    </div>
                    <Link
                      href={`/tests/${t.slug}`}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-navy-700"
                    >
                      开始了解
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 三大主题板块完整一览 */}
      <section className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        {PLATFORM_SECTIONS.map((section) => {
          const sectionTests = tests.filter(
            (t) => getSectionForCategory(t.category).id === section.id
          );
          if (sectionTests.length === 0) return null;

          return (
            <div
              key={section.id}
              id={`section-${section.id}`}
              className="scroll-mt-20"
            >
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-navy-900 sm:text-xl">
                  {section.name}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {section.tagline}
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {sectionTests.map((t) => {
                  const Icon = getCategoryIcon(t.category);
                  return (
                    <article
                      key={t.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-colors hover:border-mist-300"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mist-100 text-navy-700">
                            <Icon className="h-5 w-5" />
                          </div>
                          <FavoriteToggleButton
                            testId={t.id}
                            initialFavorite={favoriteIds.includes(t.id)}
                          />
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <EvidenceBadge
                            tier={t.evidenceTier}
                            customText={t.evidenceBadgeText}
                            compact
                          />
                        </div>

                        <h3 className="mt-2.5 text-lg font-semibold text-navy-900">
                          {t.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          {t.subtitle}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                          {t.description}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {t.dimensions.slice(0, 4).map((d) => (
                            <span
                              key={d.id}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
                            >
                              {d.shortName}
                            </span>
                          ))}
                          {t.dimensions.length > 4 && (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                              +{t.dimensions.length - 4} 维度
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-6 border-t border-slate-100 pt-4">
                        <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            约 {t.estimatedMinutes} 分钟 · {t.questionCount} 题
                          </span>
                          <span>{t.dimensions.length} 个维度</span>
                        </div>
                        <Link
                          href={`/tests/${t.slug}`}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-700"
                        >
                          了解详情与开始评估
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* 科学原则与数据伦理 */}
      <section className="border-t border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-xl font-semibold text-navy-900">
              平台科学原则与数据伦理规范
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              每一项呈现给您的分数与建议，均须守住心理测量学与个人信息保护边界。
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <p className="text-sm font-semibold text-navy-900">
                不伪造常模与信效度
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                真实样本不足 30 人（N&lt;30）一律锁定不输出统计数值；未验证量表如实标注「暂无经过验证的数据」，绝不展示虚假 IQ 与全球百分位。
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <p className="text-sm font-semibold text-navy-900">
                确定性计分与 AI 护栏
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                确定性选项洗牌消除位置偏差；计分完全由服务端代码计算，外部 AI 输出须通过 Schema 与安全后置护栏双重校验，异常时无缝降级。
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <p className="text-sm font-semibold text-navy-900">
                筛查非诊断与危机关怀
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                PHQ-9 / GAD-7 / PSS-10 明确标示非临床诊断；PSS-10 严守无公认分界原则；PHQ-9 第 9 题触发即时 12356 危机援助提示。
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                <Lock className="h-3.5 w-3.5 text-mist-500" />
                匿名可用与一键清除
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                遵循《个人信息保护法》与未满 14 周岁监护人确认规则；不强迫注册即可作答，随时可在个人中心彻底清除全部历史数据。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
