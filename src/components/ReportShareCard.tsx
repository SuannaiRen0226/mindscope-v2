"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import type { DimensionScoreItem, RawSummaryData } from "@/types/assessment";
import { APP_RELEASE_LABEL } from "@/lib/version";

interface ReportShareCardProps {
  testSlug: string;
  testTitle: string;
  versionNumber: number;
  rawSummary: RawSummaryData;
  dimensionScores: DimensionScoreItem[];
}

export function ReportShareCard({
  testSlug,
  testTitle,
  versionNumber,
  rawSummary,
  dimensionScores,
}: ReportShareCardProps) {
  const [copied, setCopied] = useState(false);

  const isMbti = testSlug === "mbti" || rawSummary.category === "mbti";
  const isBigFive =
    testSlug === "bigfive" || rawSummary.category === "personality";
  const isCognitive =
    testSlug === "cognitive" || rawSummary.category === "cognitive";
  const isScreening = Boolean(rawSummary.screening);

  const sortedDims = [...dimensionScores].sort(
    (a, b) => b.normalizedScore - a.normalizedScore
  );

  let headline = `${testTitle}完成总结`;
  const tags: string[] = [];
  let copyText = `【MindScope 心智视界 ${APP_RELEASE_LABEL} · ${testTitle} v${versionNumber}】\n`;

  if (isMbti) {
    headline = `连续偏好参考倾向：${rawSummary.mbtiCode || "—"}`;
    for (const d of dimensionScores) {
      tags.push(
        `${d.poleLeft} ${d.leftPercent}% / ${d.poleRight} ${d.rightPercent}%${
          d.uncertainZone ? "（均衡带）" : ""
        }`
      );
    }
    copyText += `${headline}\n四维连续分布：${tags.join(" | ")}\n说明：非官方探索光谱（45%–55% 为均衡带），无优劣之分。`;
  } else if (isBigFive) {
    const topTwo = sortedDims.slice(0, 2);
    headline = `鲜明特质：${topTwo.map((d) => d.shortName).join(" · ")}`;
    for (const d of dimensionScores) {
      tags.push(`${d.shortName} ${d.meanScore?.toFixed(2) ?? "—"}/5`);
    }
    copyText += `${headline}\nOCEAN 五维均值：${tags.join(" | ")}\n说明：基于 IPIP-50 简体译写，五维无高低优劣之分，非临床诊断。`;
  } else if (isCognitive) {
    const topTwo = sortedDims.slice(0, 2);
    headline = `总体客观准确率 ${rawSummary.overallAccuracyPercent ?? 0}%（答对 ${rawSummary.totalCorrect ?? 0}/${rawSummary.totalQuestions} 题）`;
    for (const d of topTwo) {
      tags.push(`优势：${d.shortName} ${d.normalizedScore}%`);
    }
    copyText += `${headline}\n相对突出维度：${tags.join(" | ")}\n说明：自研探索性认知任务，不换算标准 IQ，不代表群体百分位。`;
  } else if (isScreening && rawSummary.screening) {
    headline = `筛查总分：${rawSummary.screening.totalScore} / ${rawSummary.screening.maxScore} 分`;
    if (rawSummary.screening.referenceBand) {
      tags.push(rawSummary.screening.referenceBand);
    } else {
      tags.push("无公认临床分界（仅报总分）");
    }
    copyText += `${headline}\n${tags[0]}\n说明：筛查/自评仅供自我觉察，绝非医学诊断。`;
  } else {
    const gap = rawSummary.objectiveVsSubjectiveGap;
    headline = `综合内部维度均分 ${rawSummary.overallPercent ?? 0} 分`;
    if (gap) {
      tags.push(`客观 SJT ${gap.objectivePercent}%`);
      tags.push(`主观自评 ${gap.subjectivePercent}%`);
    }
    copyText += `${headline}\n${tags.join(" · ")}\n说明：探索性双轨情绪能力评估，非商业标准 EQ 分数。`;
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <section className="no-print rounded-2xl border border-mist-200 bg-mist-50/70 p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-navy-700">
            <Share2 className="h-3.5 w-3.5 text-mist-500" />
            个人结果速览卡（适合转发讨论对照）
          </div>
          <p className="text-base font-bold text-navy-900">{headline}</p>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag, i) => (
              <span
                key={i}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-navy-900"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-navy-700"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              已复制结果摘要
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              一键复制结果摘要
            </>
          )}
        </button>
      </div>
    </section>
  );
}
