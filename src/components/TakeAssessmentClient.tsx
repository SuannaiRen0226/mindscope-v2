"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Grid,
  Pause,
  Play,
  Send,
  Sparkles,
  Zap,
} from "lucide-react";
import type { CognitiveStimulusData } from "@/types/assessment";
import { cn, formatDuration } from "@/lib/utils";
import { VisualCellSvg, VisualStimulus } from "./VisualStimulus";

export interface TakeQuestionItem {
  id: string;
  questionType: string;
  assessmentMode: string;
  prompt: string;
  stimulus: CognitiveStimulusData | null;
  timeLimitSec: number | null;
  sortOrder: number;
  options: Array<{
    id: string;
    label: string;
    originalLabel?: string;
    text: string;
    sortOrder: number;
  }>;
}

interface TakeAssessmentClientProps {
  sessionId: string;
  testSlug: string;
  testTitle: string;
  initialIndex: number;
  initialElapsedSec: number;
  questions: TakeQuestionItem[];
  initialAnswers: Array<{
    questionId: string;
    selectedOptionId: string | null;
    reactionTimeMs: number | null;
  }>;
}

export function TakeAssessmentClient({
  sessionId,
  testTitle,
  initialIndex,
  initialElapsedSec,
  questions,
  initialAnswers,
}: TakeAssessmentClientProps) {
  const router = useRouter();

  const [currentIndex, setCurrentIndex] = useState(
    Math.min(Math.max(initialIndex, 0), Math.max(questions.length - 1, 0))
  );
  const [elapsedSec, setElapsedSec] = useState(initialElapsedSec);
  const [answersMap, setAnswersMap] = useState<
    Record<string, { selectedOptionId: string; reactionTimeMs?: number | null }>
  >(() => {
    const map: Record<
      string,
      { selectedOptionId: string; reactionTimeMs?: number | null }
    > = {};
    for (const a of initialAnswers) {
      if (a.selectedOptionId) {
        map[a.questionId] = {
          selectedOptionId: a.selectedOptionId,
          reactionTimeMs: a.reactionTimeMs,
        };
      }
    }
    return map;
  });

  const [showNavGrid, setShowNavGrid] = useState(false);
  const [memoryLocked, setMemoryLocked] = useState(false);
  const [timerPaused, setTimerPaused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [missingIndexes, setMissingIndexes] = useState<number[]>([]);
  const [saveHint, setSaveHint] = useState<string>("草稿已自动保护");
  const [autoAdvancePref, setAutoAdvancePref] = useState<boolean | null>(null);

  const questionStartTimeRef = useRef<number>(Date.now());
  const wasPausedBeforeHideRef = useRef<boolean>(false);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftStorageKey = `mindscope_draft_${sessionId}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mindscope_auto_advance");
      if (saved === "true") setAutoAdvancePref(true);
      else if (saved === "false") setAutoAdvancePref(false);
    } catch {
      // ignore local storage failures
    }
  }, []);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
    };
  }, [currentIndex]);

  // 合并本地浏览器草稿兜底
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftStorageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<
        string,
        { selectedOptionId: string; reactionTimeMs?: number | null }
      >;
      setAnswersMap((prev) => ({ ...parsed, ...prev }));
    } catch {
      // ignore local storage failures
    }
  }, [draftStorageKey]);

  // 总耗时每秒递增（支持手动暂停与切换标签页自动暂停，避免外界打断污染耗时）
  useEffect(() => {
    if (timerPaused) return;
    const timer = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timerPaused]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        wasPausedBeforeHideRef.current = timerPaused;
        setTimerPaused(true);
      } else if (!wasPausedBeforeHideRef.current) {
        setTimerPaused(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [timerPaused]);

  // 切题或记忆序列解锁时重置单题作答起始时间戳
  useEffect(() => {
    if (!memoryLocked) {
      questionStartTimeRef.current = Date.now();
    }
  }, [currentIndex, memoryLocked]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = useMemo(
    () => Object.keys(answersMap).length,
    [answersMap]
  );
  const isVisualOrTimedQuestion =
    currentQuestion?.questionType === "cognitive_mcq" ||
    currentQuestion?.questionType === "memory_sequence";
  const autoAdvance =
    autoAdvancePref !== null ? autoAdvancePref : !isVisualOrTimedQuestion;

  const toggleAutoAdvance = useCallback(() => {
    const next = !autoAdvance;
    setAutoAdvancePref(next);
    try {
      localStorage.setItem("mindscope_auto_advance", String(next));
    } catch {
      // ignore
    }
  }, [autoAdvance]);

  const handleMemoryLockChange = useCallback((isShowing: boolean) => {
    setMemoryLocked(isShowing);
    if (!isShowing) {
      questionStartTimeRef.current = Date.now();
    }
  }, []);

  const selectOption = useCallback(
    async (optionId: string) => {
      if (!currentQuestion || memoryLocked || submitting) return;

      const reactionTimeMs = Math.max(
        100,
        Date.now() - questionStartTimeRef.current
      );

      const updated = {
        ...answersMap,
        [currentQuestion.id]: { selectedOptionId: optionId, reactionTimeMs },
      };
      setAnswersMap(updated);
      setMissingIndexes((prev) => prev.filter((idx) => idx !== currentIndex));
      setSubmitError(null);
      setSaveHint("正在同步保存...");

      try {
        localStorage.setItem(draftStorageKey, JSON.stringify(updated));
      } catch {
        // ignore
      }

      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
      if (autoAdvance && currentIndex < questions.length - 1) {
        const expectedIdx = currentIndex;
        autoAdvanceTimerRef.current = setTimeout(() => {
          setCurrentIndex((idx) =>
            idx === expectedIdx ? Math.min(questions.length - 1, idx + 1) : idx
          );
          autoAdvanceTimerRef.current = null;
        }, 220);
      }

      try {
        const res = await fetch(`/api/sessions/${sessionId}/answer`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            questionId: currentQuestion.id,
            selectedOptionId: optionId,
            reactionTimeMs,
            currentIndex,
            elapsedSec,
          }),
        });
        setSaveHint(res.ok ? "云端草稿已实时保存" : "已暂存本地，交卷时自动补传");
      } catch {
        setSaveHint("网络波动，已暂存本地草稿");
      }
    },
    [
      answersMap,
      autoAdvance,
      currentIndex,
      currentQuestion,
      draftStorageKey,
      elapsedSec,
      memoryLocked,
      questions.length,
      sessionId,
      submitting,
    ]
  );

  const handleSubmitRef = useRef<() => Promise<void>>(async () => {});

  // 键盘快捷键：数字键 1-5 选择选项，方向键 ← / → 切换题目，末题已答满支持 Enter 提交
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (submitting || memoryLocked) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "ArrowRight") {
        setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
      } else if (
        e.key === "Enter" &&
        currentIndex === questions.length - 1 &&
        answeredCount === questions.length
      ) {
        e.preventDefault();
        void handleSubmitRef.current();
      } else if (e.key >= "1" && e.key <= "5" && currentQuestion) {
        const optIdx = Number(e.key) - 1;
        const opt = currentQuestion.options[optIdx];
        if (opt) {
          void selectOption(opt.id);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    answeredCount,
    currentIndex,
    currentQuestion,
    memoryLocked,
    questions.length,
    selectOption,
    submitting,
  ]);

  async function handleSubmit() {
    setSubmitError(null);

    const missing = questions
      .map((q, idx) => (!answersMap[q.id]?.selectedOptionId ? idx : -1))
      .filter((idx) => idx >= 0);

    if (missing.length > 0) {
      setMissingIndexes(missing);
      setShowNavGrid(true);
      setSubmitError(
        `您还有 ${missing.length} 道题目尚未作答（已标红题号：第 ${missing
          .slice(0, 6)
          .map((i) => i + 1)
          .join("、")}${missing.length > 6 ? " 等" : ""} 题），请补齐后再提交。`
      );
      return;
    }

    setSubmitting(true);
    try {
      const payloadAnswers = Object.entries(answersMap).map(
        ([questionId, v]) => ({
          questionId,
          selectedOptionId: v.selectedOptionId,
          reactionTimeMs: v.reactionTimeMs ?? null,
        })
      );

      const res = await fetch(`/api/sessions/${sessionId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          elapsedSec,
          answers: payloadAnswers,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        missingIndexes?: number[];
      };

      if (!res.ok) {
        if (data.missingIndexes && data.missingIndexes.length > 0) {
          setMissingIndexes(data.missingIndexes);
          setShowNavGrid(true);
        }
        setSubmitError(data.error || "提交失败，请检查未作答题目");
        return;
      }

      try {
        localStorage.removeItem(draftStorageKey);
      } catch {
        // ignore
      }
      router.push(`/reports/${sessionId}`);
    } catch {
      setSubmitError("提交请求失败，请检查连接后重试");
    } finally {
      setSubmitting(false);
    }
  }

  handleSubmitRef.current = handleSubmit;

  const progressPercent = Math.round(
    (answeredCount / Math.max(questions.length, 1)) * 100
  );
  const milestoneNotice = useMemo(() => {
    if (questions.length < 4 || answeredCount === 0) return null;
    if (answeredCount === questions.length) {
      return "全部题目已作答，按 Enter 键或点击下方按钮即可提交生成完整报告。";
    }
    if (progressPercent >= 75) {
      return "已完成超过 3/4，即将抵达终点，请继续保持真实从容的作答节奏。";
    }
    if (progressPercent >= 50) {
      return "进度已过半！继续依第一直觉或近况感受作答，结果更有参考价值。";
    }
    if (progressPercent >= 25) {
      return "已完成 1/4，进度顺畅，系统会持续同步并保护您的作答草稿。";
    }
    return null;
  }, [answeredCount, progressPercent, questions.length]);

  if (!currentQuestion) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-slate-600">
        当前版本暂无可作答题目，请返回测试详情页检查。
      </div>
    );
  }

  const currentSelectedId = answersMap[currentQuestion.id]?.selectedOptionId;
  const optionVisuals = currentQuestion.stimulus?.optionVisuals;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      {/* 顶部进度状态栏 */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2 font-medium text-navy-900">
            <span>{testTitle}</span>
            <span className="text-slate-300">|</span>
            <span>
              第 {currentIndex + 1} / {questions.length} 题
            </span>
            <button
              type="button"
              onClick={toggleAutoAdvance}
              title="切换选择选项后是否自动跳转下一题"
              className={cn(
                "ml-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors",
                autoAdvance
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100"
              )}
            >
              <Zap className="h-3 w-3" />
              自动切题：{autoAdvance ? "开" : "关"}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTimerPaused((p) => !p)}
              title={timerPaused ? "继续计时" : "暂停计时（离开标签页也会自动暂停）"}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-mist-50"
            >
              <Clock className="h-3.5 w-3.5 text-mist-500" />
              <span>{formatDuration(elapsedSec)}</span>
              {timerPaused ? (
                <Play className="h-3 w-3 text-amber-600" />
              ) : (
                <Pause className="h-3 w-3 text-slate-400" />
              )}
            </button>
            <span className="hidden text-slate-400 sm:inline">{saveHint}</span>
            <button
              type="button"
              onClick={() => setShowNavGrid((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-navy-900 hover:bg-mist-50"
            >
              <Grid className="h-3.5 w-3.5" />
              题号面板 ({answeredCount}/{questions.length})
            </button>
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-mist-100">
          <div
            className="h-full bg-navy-700 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {milestoneNotice && (
          <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-mist-50 px-3 py-1.5 text-[11px] text-navy-800">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>{milestoneNotice}</span>
          </div>
        )}

        {showNavGrid && (
          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="mb-2 text-xs text-slate-500">
              点击任意题号跳转（深蓝=已答，红框=未答拦截提示，白底=待答）
            </p>
            <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
              {questions.map((q, idx) => {
                const answered = Boolean(answersMap[q.id]?.selectedOptionId);
                const isMissing = missingIndexes.includes(idx);
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={cn(
                      "rounded-md py-1.5 text-xs font-medium transition-colors",
                      isCurrent && "ring-2 ring-navy-900 ring-offset-1",
                      isMissing && !answered
                        ? "border border-red-400 bg-red-50 text-red-700"
                        : answered
                          ? "bg-navy-900 text-white"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-mist-50"
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 主答题卡片：答题阶段隐藏维度、难度与作答模式提示，减轻心理负担 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="rounded-full bg-mist-100 px-3 py-0.5 text-xs font-medium text-navy-700">
            第 {currentIndex + 1} / {questions.length} 题
          </span>
          <span className="hidden text-[11px] text-slate-400 sm:inline">
            快捷键：数字 1–{Math.min(5, currentQuestion.options.length)} 选答 · ← / → 切题
            {currentIndex === questions.length - 1 &&
            answeredCount === questions.length
              ? " · Enter 提交"
              : ""}
          </span>
        </div>

        <VisualStimulus
          questionId={currentQuestion.id}
          stimulus={currentQuestion.stimulus}
          alreadyAnswered={Boolean(currentSelectedId)}
          onMemoryLockChange={handleMemoryLockChange}
        />

        <h2 className="whitespace-pre-line text-base leading-relaxed font-medium text-navy-900 sm:text-lg">
          {currentQuestion.prompt}
        </h2>

        {memoryLocked && (
          <div className="mt-5 rounded-xl border border-mist-200 bg-mist-50 px-4 py-3 text-xs text-navy-700">
            请先专注记忆上方呈现的序列，倒计时结束隐藏后将自动解锁下方作答选项。
          </div>
        )}

        <div
          className={cn(
            "mt-6 space-y-3",
            optionVisuals && "grid gap-3 space-y-0 sm:grid-cols-2"
          )}
        >
          {currentQuestion.options.map((opt) => {
            const selected = currentSelectedId === opt.id;
            const visual = optionVisuals?.[opt.originalLabel ?? opt.label];
            return (
              <button
                key={opt.id}
                type="button"
                disabled={memoryLocked || submitting}
                onClick={() => selectOption(opt.id)}
                className={cn(
                  "flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition-all",
                  memoryLocked && "cursor-not-allowed opacity-45",
                  selected
                    ? "border-navy-900 bg-mist-50 ring-1 ring-navy-900"
                    : "border-slate-200 bg-white hover:border-mist-300 hover:bg-mist-50/40"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                    selected
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-slate-300 bg-slate-50 text-slate-700"
                  )}
                >
                  {opt.label}
                </span>

                {visual && (
                  <div className="stimulus-light-surface h-14 w-14 shrink-0 rounded-lg border border-slate-200 bg-white p-1">
                    <VisualCellSvg cell={visual} />
                  </div>
                )}

                <span className="flex-1 text-sm leading-relaxed text-slate-800">
                  {opt.text}
                </span>

                {selected && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-navy-900" />
                )}
              </button>
            );
          })}
        </div>

        {submitError && (
          <div className="mt-5 flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
            {missingIndexes.length > 0 && (
              <button
                type="button"
                onClick={() => setCurrentIndex(missingIndexes[0])}
                className="shrink-0 rounded-md bg-red-700 px-3 py-1.5 font-medium text-white hover:bg-red-800"
              >
                跳转到第 {missingIndexes[0] + 1} 题
              </button>
            )}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={currentIndex === 0 || submitting}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-mist-50 disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            上一题
          </button>

          <div className="flex items-center gap-2.5">
            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-5 py-2 text-sm font-medium text-white hover:bg-navy-700"
              >
                下一题
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-5 py-2 text-sm font-medium text-white hover:bg-navy-700 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? "正在计算得分与生成报告..." : "提交并查看完整报告"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
