import Link from "next/link";
import { APP_RELEASE_LABEL } from "@/lib/version";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-navy-900">
              MindScope（心智视界）{APP_RELEASE_LABEL}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              基于认知心理学、心理测量学与确定性计分工程构建的个人认知、情绪与偏好探索平台。所有筛查与自研工具均非临床医学诊断，亦不换算标准化商用 IQ / EQ 分数。
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              三大主题板块
            </p>
            <ul className="mt-2.5 space-y-1.5 text-sm text-slate-600">
              <li>
                <Link href="/tests/cognitive" className="hover:text-navy-900">
                  思维与认知 · 多维认知能力评估
                </Link>
              </li>
              <li>
                <Link href="/tests/mbti" className="hover:text-navy-900">
                  人格偏好 · MBTI 16 型偏好探索
                </Link>
              </li>
              <li>
                <Link href="/tests/eq" className="hover:text-navy-900">
                  情绪与状态 · 情商与情绪能力评估
                </Link>
              </li>
              <li>
                <Link href="/tests/phq9" className="hover:text-navy-900">
                  情绪与状态 · PHQ-9 / GAD-7 / PSS-10 筛查
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              科学依据与数据伦理
            </p>
            <ul className="mt-2.5 space-y-1.5 text-sm text-slate-600">
              <li>
                <Link href="/science" className="hover:text-navy-900">
                  心理测量学资料库与实时样本公示
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-navy-900">
                  隐私保护、PIPL 与未成年人确认机制
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-navy-900">
                  个人记录管理与数据彻底清除
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            所有原始数据仅用于个人分析；未达实证门槛（N&lt;30）指标一律标注「暂无经过验证的数据」。
          </p>
          <p>
            MindScope {APP_RELEASE_LABEL} · 非临床心理诊断工具 · 援助热线 12356
          </p>
        </div>
      </div>
    </footer>
  );
}
