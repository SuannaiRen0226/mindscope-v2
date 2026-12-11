"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Clock, Layers, Search, X } from "lucide-react";
import { PLATFORM_SECTIONS, getSectionForCategory } from "@/lib/sections";
import { cn } from "@/lib/utils";
import { EvidenceBadge } from "./EvidenceBadge";
import { FavoriteToggleButton } from "./FavoriteToggleButton";

interface TestCatalogItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  evidenceTier: string;
  evidenceBadgeText: string;
  description: string;
  estimatedMinutes: number;
  targetAge: string;
  questionCount: number;
  dimensions: Array<{ id: string; code: string; shortName: string }>;
}

const FILTER_TABS = [
  { key: "all", label: "全部测评" },
  ...PLATFORM_SECTIONS.map((s) => ({ key: s.id, label: s.name })),
  { key: "favorites", label: "我的收藏" },
];

export function TestsCatalogClient({
  tests,
  initialFavoriteIds,
}: {
  tests: TestCatalogItem[];
  initialFavoriteIds: string[];
}) {
  const [activeTab, setActiveTab] = useState("all");
  const [query, setQuery] = useState("");
  const [favoriteIds, setFavoriteIds] = useState<string[]>(initialFavoriteIds);

  function handleFavoriteToggle(testId: string, nextFavorite: boolean) {
    setFavoriteIds((prev) =>
      nextFavorite
        ? Array.from(new Set([...prev, testId]))
        : prev.filter((id) => id !== testId)
    );
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tests.filter((t) => {
      if (activeTab === "favorites" && !favoriteIds.includes(t.id)) {
        return false;
      }
      if (activeTab !== "all" && activeTab !== "favorites") {
        const sec = getSectionForCategory(t.category);
        if (sec.id !== activeTab) return false;
      }
      if (!q) return true;
      const haystack = [
        t.slug,
        t.title,
        t.subtitle,
        t.description,
        getSectionForCategory(t.category).name,
        ...t.dimensions.map((d) => d.shortName),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeTab, favoriteIds, query, tests]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors",
                activeTab === tab.key
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-mist-50 hover:text-navy-900"
              )}
            >
              {tab.label}
              {tab.key === "favorites" && favoriteIds.length > 0
                ? ` (${favoriteIds.length})`
                : ""}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索 MBTI、PHQ-9、认知..."
            aria-label="搜索测评"
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-8 pl-9 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="清空搜索"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          当前筛选或搜索条件下暂无匹配测评。
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((t) => {
            const section = getSectionForCategory(t.category);
            return (
              <div
                key={t.id}
                className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:flex-row lg:items-center"
              >
                <div className="max-w-3xl space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-mist-100 px-2 py-0.5 text-xs font-medium text-navy-700">
                      {section.name}
                    </span>
                    <EvidenceBadge
                      tier={t.evidenceTier}
                      customText={t.evidenceBadgeText}
                    />
                  </div>
                  <h2 className="text-xl font-semibold text-navy-900">
                    {t.title}
                  </h2>
                  <p className="text-sm font-medium text-slate-500">
                    {t.subtitle}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {t.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {t.dimensions.map((d) => (
                      <span
                        key={d.id}
                        className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700"
                      >
                        {d.shortName}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 flex-col justify-between gap-4 border-t border-slate-100 pt-4 lg:w-60 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-mist-500" />
                      预计耗时：约 {t.estimatedMinutes} 分钟
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-mist-500" />
                      规模：{t.questionCount} 题 · {t.dimensions.length} 维度
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <FavoriteToggleButton
                      testId={t.id}
                      initialFavorite={favoriteIds.includes(t.id)}
                      onToggle={handleFavoriteToggle}
                    />
                    <Link
                      href={`/tests/${t.slug}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-700"
                    >
                      进入评估
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
