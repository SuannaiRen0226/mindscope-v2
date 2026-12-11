"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, XCircle } from "lucide-react";
import type { CognitiveStimulusData } from "@/types/assessment";
import { cn } from "@/lib/utils";
import { VisualCellSvg } from "./VisualStimulus";

export interface ObjectiveReviewItem {
  questionId: string;
  order: number;
  dimensionCode: string;
  difficulty: string | null;
  prompt: string;
  stimulus: CognitiveStimulusData | null;
  userSelectedLabel: string | null;
  userSelectedText: string;
  userValue: number;
  isOptimal: boolean;
  bestLabel: string;
  bestText: string;
  bestValue: number;
  theoreticalNote: string | null;
  explanation: string | null;
}

export function ObjectiveReviewAccordion({
  reviews,
  title = "客观任务逐题解析",
}: {
  reviews: ObjectiveReviewItem[];
  title?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [onlyNonOptimal, setOnlyNonOptimal] = useState(false);

  if (reviews.length === 0) return null;

  const displayed = onlyNonOptimal
    ? reviews.filter((r) => !r.isOptimal)
    : reviews;
  const optimalCount = reviews.filter((r) => r.isOptimal).length;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-navy-900">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">
            共 {reviews.length} 道客观题，其中最优匹配 {optimalCount} 题
          </p>
        </div>

        <div className="no-print flex items-center gap-2.5">
          {expanded && (
            <button
              type="button"
              onClick={() => setOnlyNonOptimal((v) => !v)}
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs font-medium",
                onlyNonOptimal
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-mist-50"
              )}
            >
              {onlyNonOptimal ? "显示全部题目" : "仅看未选最优项"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-mist-50 px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-mist-100"
          >
            {expanded ? (
              <>
                收起逐题解析 <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                展开逐题解析 <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-5 space-y-4">
          {displayed.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-4 text-center text-xs text-slate-500">
              所有客观题均已命中推荐最优答案。
            </p>
          ) : (
            displayed.map((r) => (
              <div
                key={r.questionId}
                className="print-break-inside-avoid rounded-xl border border-slate-200 bg-slate-50/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-navy-900">
                    第 {r.order} 题 · 维度 {r.dimensionCode}
                    {r.difficulty ? ` · ${r.difficulty}` : ""}
                  </span>
                  {r.isOptimal ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      命中推荐答案
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                      <XCircle className="h-3.5 w-3.5" />
                      可进一步核对解析
                    </span>
                  )}
                </div>

                {r.stimulus?.kind === "matrix_3x3" && r.stimulus.cells && (
                  <div className="mt-3 grid max-w-[160px] grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-white p-1.5">
                    {r.stimulus.cells.map((cell, i) => (
                      <div key={i} className="aspect-square">
                        <VisualCellSvg cell={cell} />
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-2.5 whitespace-pre-line text-sm text-navy-900">
                  {r.prompt}
                </p>

                <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <span className="font-semibold text-slate-500">您的选择：</span>
                    <span className="text-navy-900">
                      {r.userSelectedLabel
                        ? `${r.userSelectedLabel}. ${r.userSelectedText}`
                        : "未作答"}
                    </span>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5">
                    <span className="font-semibold text-emerald-800">推荐答案：</span>
                    <span className="text-emerald-950">
                      {r.bestLabel}. {r.bestText}
                    </span>
                  </div>
                </div>

                {r.explanation && (
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    <strong className="text-navy-900">解析：</strong>
                    {r.explanation}
                  </p>
                )}
                {r.theoreticalNote && (
                  <p className="mt-1 text-[11px] text-slate-500">
                    理论要点：{r.theoreticalNote}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}
