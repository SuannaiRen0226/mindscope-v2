"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  DifficultyBreakdownItem,
  DimensionScoreItem,
} from "@/types/assessment";
import { cn } from "@/lib/utils";

function useClientMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

const TOOLTIP_STYLE = {
  backgroundColor: "var(--chart-tooltip-bg)",
  borderColor: "var(--chart-tooltip-border)",
  borderRadius: "10px",
  fontSize: "12px",
  color: "var(--text-main)",
};

export function DimensionRadarChart({
  dimensions,
}: {
  dimensions: DimensionScoreItem[];
}) {
  const mounted = useClientMounted();
  const data = dimensions.map((d) => ({
    name: d.shortName,
    score: d.normalizedScore,
  }));

  return (
    <div className="h-[300px] w-full">
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="var(--chart-grid)" />
            <PolarAngleAxis
              dataKey="name"
              tick={{ fill: "var(--chart-text)", fontSize: 12 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{ fill: "var(--chart-tick)", fontSize: 10 }}
            />
            <Radar
              name="内部维度尺度"
              dataKey="score"
              stroke="var(--chart-bar-primary)"
              fill="var(--chart-bar-secondary)"
              fillOpacity={0.28}
              strokeWidth={2}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value: number) => [`${value} / 100`, "内部维度尺度（非常模百分位）"]}
            />
          </RadarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-full items-center justify-center text-xs text-slate-400">
          正在渲染维度雷达图...
        </div>
      )}
    </div>
  );
}

export function DimensionBarChart({
  dimensions,
}: {
  dimensions: DimensionScoreItem[];
}) {
  const mounted = useClientMounted();
  const data = dimensions.map((d) => ({
    name: d.shortName,
    score: d.normalizedScore,
  }));

  return (
    <div className="h-[300px] w-full">
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 16, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis
              type="number"
              domain={[0, 100]}
              tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={78}
              tick={{ fill: "var(--chart-text)", fontSize: 12 }}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value: number) => [`${value} 分`, "内部维度尺度"]}
            />
            <Bar
              dataKey="score"
              fill="var(--chart-bar-primary)"
              radius={[0, 6, 6, 0]}
              barSize={18}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-full items-center justify-center text-xs text-slate-400">
          正在渲染柱状图...
        </div>
      )}
    </div>
  );
}

export function CognitiveDifficultyChart({
  breakdown,
}: {
  breakdown: DifficultyBreakdownItem[];
}) {
  const mounted = useClientMounted();
  const data = breakdown.map((b) => ({
    name: b.label,
    准确率: b.accuracyPercent,
    答对题数: b.correct,
  }));

  return (
    <div className="h-[240px] w-full">
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: "var(--chart-text)" }}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(val: number) => [`${val}%`, "梯度准确率"]}
            />
            <Bar
              dataKey="准确率"
              fill="var(--chart-bar-secondary)"
              radius={[6, 6, 0, 0]}
              barSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-full items-center justify-center text-xs text-slate-400">
          正在渲染难度梯度图...
        </div>
      )}
    </div>
  );
}

export function EqComparisonChart({
  dimensions,
}: {
  dimensions: DimensionScoreItem[];
}) {
  const mounted = useClientMounted();
  const data = dimensions.map((d) => ({
    name: d.shortName,
    客观情境任务: d.objectiveScore ?? 0,
    主观自评折算: d.subjectiveScore ?? 0,
  }));

  return (
    <div className="h-[290px] w-full">
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: "var(--chart-text)" }}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
            />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: 12, color: "var(--chart-text)" }} />
            <Bar
              dataKey="客观情境任务"
              fill="var(--chart-bar-primary)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="主观自评折算"
              fill="var(--chart-bar-secondary)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-full items-center justify-center text-xs text-slate-400">
          正在渲染主客观对照图...
        </div>
      )}
    </div>
  );
}

export function MbtiContinuumBars({
  dimensions,
}: {
  dimensions: DimensionScoreItem[];
}) {
  return (
    <div className="space-y-5">
      {dimensions.map((d) => {
        const leftPct = d.leftPercent ?? 50;
        const rightPct = d.rightPercent ?? 50;
        const leftFavored = leftPct >= 50;

        return (
          <div
            key={d.code}
            className={cn(
              "rounded-xl border p-4",
              d.uncertainZone
                ? "border-accent-purple/40 bg-accent-purpleSoft/40"
                : "border-slate-200 bg-white"
            )}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-navy-900">
                {d.name}
              </span>
              {d.uncertainZone ? (
                <span className="rounded-full bg-accent-purple/15 px-2.5 py-0.5 text-xs font-medium text-accent-purple">
                  中间均衡不确定区（45%–55%）
                </span>
              ) : (
                <span className="text-xs font-medium text-mist-600">
                  {d.levelLabel}
                </span>
              )}
            </div>

            <div className="mb-1.5 flex justify-between text-xs font-semibold">
              <span className={leftFavored ? "text-navy-900" : "text-slate-500"}>
                {d.poleLeft}（{leftPct}%）
              </span>
              <span className={!leftFavored ? "text-navy-900" : "text-slate-500"}>
                {d.poleRight}（{rightPct}%）
              </span>
            </div>

            <div className="relative h-4 w-full overflow-hidden rounded-full bg-mist-100">
              {/* 45%-55% 中间不确定地带阴影标注 */}
              <div
                className="absolute inset-y-0 z-10 border-x border-dashed border-slate-400/60 bg-slate-200/40"
                style={{ left: "45%", width: "10%" }}
                title="45%–55% 中间均衡带"
              />
              <div
                className={cn(
                  "h-full transition-all",
                  d.uncertainZone ? "bg-accent-purple" : "bg-navy-700"
                )}
                style={{ width: `${leftPct}%` }}
              />
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
              {d.interpretation}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function HistoryComparisonChart({
  title,
  seriesData,
  seriesKeys,
}: {
  title: string;
  seriesData: Array<Record<string, string | number>>;
  seriesKeys: Array<{ key: string; label: string; color: string }>;
}) {
  const mounted = useClientMounted();

  if (seriesData.length < 2) {
    return null;
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
        <span className="text-xs text-slate-500">
          测量误差提示：相邻作答微幅波动可能源自状态或疲劳差异，非真实特质突变
        </span>
      </div>
      <div className="h-[260px] w-full">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={seriesData} margin={{ top: 8, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
              <XAxis
                dataKey="dateLabel"
                tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: "var(--chart-tick)" }}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: 12, color: "var(--chart-text)" }} />
              {seriesKeys.map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2}
                  dot={{ r: 3.5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            正在渲染历史趋势图...
          </div>
        )}
      </div>
    </div>
  );
}
