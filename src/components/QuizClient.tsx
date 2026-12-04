// MindScope V2.0 — quiz page client (Stage 3).
// - Breakpoint resume: answers + elapsed time + memory timers are loaded
//   from the session and auto-saved (PATCH) on every change.
// - Timer is pausable by the user and auto-pauses when the tab is hidden.
// - Keyboard: 1–5 select an option, ← / → move between questions.
// - Memory items show the stimulus presenter first (practice = skippable,
//   standard = fixed 6 s, tab switch only pauses, never resets).
// - SVG items reuse the Stage 2 ZoomableSvg (magnifier + Esc + close btn).
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import SvgTask from "@/components/svg-tasks/SvgTask";
import MemoryPresenter from "@/components/MemoryPresenter";

const LIKERT_LABELS = ["非常不符合", "比较不符合", "不确定", "比较符合", "非常符合"];

interface PublicQuestion {
  code: string;
  index: number;
  dimension: string;
  dimensionName: string;
  subDimension: string | null;
  difficulty: string | null;
  responseType: string;
  stem: string;
  likertText?: string;
  stimulus?: string | null;
  stimulusClass?: string | null;
  options: { key: string; text: string }[];
  svg?: { type: string; [key: string]: unknown } | null;
  memoryMode?: "practice" | "standard";
}

interface SessionData {
  session: {
    id: string;
    slug: string;
    testName: string;
    formCode: string;
    status: string;
    total: number;
    answered: number;
    activeElapsedSec: number;
    resultId?: string | null;
  };
  questions: PublicQuestion[];
  answers: Record<string, string | number>;
  memoryTimers: Record<string, number>;
}

function fmtElapsed(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m} 分 ${String(s).padStart(2, "0")} 秒` : `${s} 秒`;
}

export default function QuizClient({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [data, setData] = useState<SessionData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [memoryTimers, setMemoryTimers] = useState<Record<string, number>>({});
  const [memoryDone, setMemoryDone] = useState<Set<string>>(new Set());
  const [elapsed, setElapsed] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);
  const [navOpen, setNavOpen] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const elapsedRef = useRef(0);
  // Latest answers, updated synchronously on every selection. The
  // debounced PATCH lags up to 400 ms behind the UI: without this ref a
  // refresh/close inside that window would silently lose the last answer,
  // because the unload save only sent elapsedSec.
  const answersRef = useRef<Record<string, string | number>>({});
  const timerRunningRef = useRef(true);
  // Once the submit POST has started, the session is SUBMITTED on the
  // server: every later PATCH (interval save, unmount/beforeunload save)
  // would return 409 and log a console error. Guard all of them.
  const submittedRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);
  const wasRunningBeforeHideRef = useRef(false);

  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);
  useEffect(() => {
    timerRunningRef.current = timerRunning;
  }, [timerRunning]);

  const save = useCallback(
    (payload: { answers?: Record<string, string | number>; elapsedSec?: number; memoryTimers?: Record<string, number> }) => {
      if (submittedRef.current) return;
      setSaveState("saving");
      fetch(`/api/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          setSaveState("saved");
        })
        .catch(() => setSaveState("failed"));
    },
    [sessionId],
  );

  const saveDebounced = useCallback(
    (payload: { answers?: Record<string, string | number>; elapsedSec?: number; memoryTimers?: Record<string, number> }) => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => save(payload), 400);
    },
    [save],
  );

  // Load session (breakpoint resume).
  useEffect(() => {
    fetch(`/api/sessions/${sessionId}`)
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) throw new Error(d.error ?? "加载会话失败");
        setData(d as SessionData);
        setAnswers(d.answers ?? {});
        answersRef.current = d.answers ?? {};
        setElapsed(d.session.activeElapsedSec ?? 0);
        setMemoryTimers(d.memoryTimers ?? {});
        const timers = (d.memoryTimers ?? {}) as Record<string, number>;
        const done = new Set<string>();
        for (const [code, sec] of Object.entries(timers)) {
          if (sec >= 6) done.add(code);
        }
        setMemoryDone(done);
        // Resume at the first unanswered question.
        const firstUnanswered = (d.questions as PublicQuestion[]).findIndex(
          (q) => (d.answers ?? {})[q.code] === undefined,
        );
        if (firstUnanswered > 0) setIndex(firstUnanswered);
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, [sessionId]);

  // Main timer: ticks while running and the tab is visible.
  useEffect(() => {
    const t = window.setInterval(() => {
      if (timerRunningRef.current && !document.hidden) setElapsed((e) => e + 1);
    }, 1000);
    const onVis = () => {
      if (document.hidden) {
        wasRunningBeforeHideRef.current = timerRunningRef.current;
        setTimerRunning(false);
      } else if (wasRunningBeforeHideRef.current) {
        setTimerRunning(true);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Periodic elapsed save + save on unmount / page hide.
  useEffect(() => {
    const t = window.setInterval(() => {
      if (!submittedRef.current) save({ elapsedSec: elapsedRef.current });
    }, 20000);
    const onHide = () => {
      if (submittedRef.current) return;
      // Flush the latest answers too: a debounced save may still be
      // pending (400 ms), and this is the last chance to persist it.
      fetch(`/api/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: answersRef.current, elapsedSec: elapsedRef.current }),
        keepalive: true,
      }).catch(() => undefined);
    };
    window.addEventListener("beforeunload", onHide);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("beforeunload", onHide);
      onHide();
    };
  }, [sessionId, save]);

  const questions = data?.questions ?? [];
  const q = questions[index];
  const presenterActive =
    !!q &&
    q.responseType === "memory_choice" &&
    q.stimulus != null &&
    !memoryDone.has(q.code);

  const selectAnswer = useCallback(
    (value: string | number) => {
      if (!q) return;
      answersRef.current = { ...answersRef.current, [q.code]: value };
      setAnswers((prev) => {
        const next = { ...prev, [q.code]: value };
        saveDebounced({ answers: { [q.code]: value }, elapsedSec: elapsedRef.current });
        return next;
      });
    },
    [q, saveDebounced],
  );

  // Keyboard: 1–5 select, ←/→ navigate (ignored while the memory
  // presenter is showing or a dialog is open).
  useEffect(() => {
    if (!q) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName)) return;
      if (submitOpen || presenterActive) return;
      if (e.key >= "1" && e.key <= "5") {
        const n = Number(e.key);
        if (q.responseType === "likert_5") {
          if (n >= 1 && n <= 5) selectAnswer(n);
        } else if (q.options[n - 1]) {
          selectAnswer(q.options[n - 1].key);
        }
      } else if (e.key === "ArrowRight") {
        setIndex((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, questions.length, selectAnswer, submitOpen, presenterActive]);

  // Esc closes the submit dialog.
  useEffect(() => {
    if (!submitOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSubmitOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [submitOpen]);

  if (error) {
    return (
      <div className="card" style={{ padding: 20 }} role="alert">
        <h1 style={{ fontSize: 18, fontWeight: 700 }}>无法加载测评</h1>
        <p>{error}</p>
        <p className="muted" style={{ fontSize: 13 }}>
          访客会话有效期为 24 小时无活动；过期后请从测试中心重新开始。
        </p>
      </div>
    );
  }
  if (!data || !q) {
    return (
      <p className="muted" role="status">
        正在加载测评…
      </p>
    );
  }
  if (data.session.status !== "IN_PROGRESS") {
    return (
      <div className="card" style={{ padding: 20 }}>
        <h1 style={{ fontSize: 18, fontWeight: 700 }}>该会话已{data.session.status === "SUBMITTED" ? "提交" : "结束"}</h1>
        {data.session.resultId ? (
          <p>
            <a href={`/results/${data.session.resultId}`} style={{ color: "var(--accent)" }}>
              查看测评结果 →
            </a>
          </p>
        ) : (
          <p className="muted">请从测试中心重新开始一次测评。</p>
        )}
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const total = questions.length;
  const unanswered = total - answeredCount;
  const currentAnswer = answers[q.code];

  const markMemoryDone = (code: string, seconds: number) => {
    setMemoryTimers((prev) => {
      const next = { ...prev, [code]: Math.max(prev[code] ?? 0, seconds) };
      saveDebounced({ memoryTimers: { [code]: next[code] } });
      return next;
    });
    setMemoryDone((prev) => new Set(prev).add(code));
  };

  const doSubmit = async () => {
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durationSec: elapsedRef.current }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error ?? `交卷失败（${res.status}）`);
      router.push(`/results/${d.resultId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setSubmitting(false);
      setSubmitOpen(false);
    }
  };

  return (
    <div className="fade-in">
      {/* Header: test, progress, timer */}
      <div
        className="card no-print"
        style={{ padding: "12px 16px", display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}
      >
        <div>
          <strong>{data.session.testName}</strong>
          <span className="muted" style={{ fontSize: 13 }}> · {data.session.formCode}</span>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 13 }} aria-live="polite">
            已答 {answeredCount} / {total}
          </span>
          <span style={{ fontSize: 13 }} aria-label="用时">
            用时 {fmtElapsed(elapsed)}
          </span>
          <button
            type="button"
            className="btn"
            style={{ padding: "4px 10px", fontSize: 13 }}
            onClick={() => {
              const next = !timerRunning;
              setTimerRunning(next);
              if (!next) save({ elapsedSec: elapsedRef.current });
            }}
            aria-pressed={!timerRunning}
          >
            {timerRunning ? "暂停计时" : "继续计时"}
          </button>
          <span className="muted" style={{ fontSize: 12 }} aria-live="polite">
            {saveState === "saving" ? "保存中…" : saveState === "saved" ? "已保存" : saveState === "failed" ? "保存失败（将重试）" : ""}
          </span>
          <button type="button" className="btn btn-primary" style={{ padding: "6px 14px" }} onClick={() => setSubmitOpen(true)}>
            交卷
          </button>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={answeredCount}
          aria-label="作答进度"
          style={{ flexBasis: "100%", height: 6, borderRadius: 3, background: "var(--line)", overflow: "hidden" }}
        >
          <div style={{ height: "100%", width: `${(answeredCount / total) * 100}%`, background: "var(--accent)" }} />
        </div>
      </div>

      <div className="quiz-layout" style={{ display: "flex", gap: 16, marginTop: 16, alignItems: "flex-start" }}>
        {/* Question navigator */}
        <aside className="card no-print quiz-nav" style={{ padding: 14, width: 220, flexShrink: 0 }} aria-label="题号导航">
          <button
            type="button"
            className="btn"
            style={{ width: "100%", justifyContent: "space-between" }}
            onClick={() => setNavOpen((v) => !v)}
            aria-expanded={navOpen}
            aria-controls="quiz-nav-grid"
          >
            题号导航 {navOpen ? "▴ 收起" : "▾ 展开"}
          </button>
          <div
            id="quiz-nav-grid"
            data-nav-open={navOpen}
            style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}
          >
            {questions.map((item, i) => (
              <button
                key={item.code}
                type="button"
                className="nav-num"
                data-answered={answers[item.code] !== undefined}
                data-current={i === index}
                onClick={() => setIndex(i)}
                aria-label={`第 ${i + 1} 题${answers[item.code] !== undefined ? "（已答）" : "（未答）"}`}
                aria-current={i === index ? "true" : undefined}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 12, margin: "10px 0 0", lineHeight: 1.6 }}>
            键盘：数字键 1–5 选择，← → 切换题目。
          </p>
        </aside>

        {/* Question */}
        <section className="card" style={{ padding: 20, flex: 1, minWidth: 0 }} aria-labelledby="quiz-stem">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span className="badge">
              第 {index + 1} / {total} 题
            </span>
            <span className="badge badge-violet">{q.dimensionName}</span>
            {q.subDimension && <span className="badge">{q.subDimension}</span>}
            {q.difficulty && (
              <span className="badge">{q.difficulty === "basic" ? "基础" : q.difficulty === "medium" ? "中等" : "较难"}</span>
            )}
          </div>

          {presenterActive ? (
            <div style={{ marginTop: 16 }}>
              <MemoryPresenter
                key={q.code}
                stimulus={q.stimulus as string}
                stimulusClass={q.stimulusClass}
                mode={q.memoryMode ?? "standard"}
                initialElapsedSec={memoryTimers[q.code] ?? 0}
                onElapsed={(sec) => {
                  setMemoryTimers((prev) => ({ ...prev, [q.code]: Math.max(prev[q.code] ?? 0, sec) }));
                }}
                onDone={() => markMemoryDone(q.code, 6)}
              />
              <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>
                呈现结束后显示题目：{q.stem}
              </p>
            </div>
          ) : (
            <div className="fade-in" key={q.code}>
              <h2 id="quiz-stem" style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.7, margin: "14px 0 0" }}>
                {q.responseType === "likert_5" ? (q.likertText ?? q.stem) : q.stem}
              </h2>
              {q.svg && (
                <div style={{ marginTop: 14 }}>
                  <SvgTask params={q.svg as never} label={`${q.code} 图形`} />
                </div>
              )}
              <div style={{ display: "grid", gap: 10, marginTop: 16 }} role="radiogroup" aria-label="选项">
                {q.responseType === "likert_5"
                  ? LIKERT_LABELS.map((label, i) => {
                      const value = i + 1;
                      return (
                        <button
                          key={value}
                          type="button"
                          className="opt-btn"
                          role="radio"
                          aria-checked={currentAnswer === value}
                          onClick={() => selectAnswer(value)}
                        >
                          <span aria-hidden="true" style={{ fontWeight: 700, minWidth: 20 }}>
                            {value}
                          </span>
                          <span>{label}</span>
                        </button>
                      );
                    })
                  : q.options.map((opt, i) => (
                      <button
                        key={opt.key}
                        type="button"
                        className="opt-btn"
                        role="radio"
                        aria-checked={currentAnswer === opt.key}
                        onClick={() => selectAnswer(opt.key)}
                      >
                        <span aria-hidden="true" style={{ fontWeight: 700, minWidth: 20 }}>
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{opt.text}</span>
                      </button>
                    ))}
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
            <button type="button" className="btn" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
              ← 上一题
            </button>
            {index < total - 1 ? (
              <button type="button" className="btn btn-primary" onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}>
                下一题 →
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => setSubmitOpen(true)}>
                检查并交卷
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Submit confirmation */}
      {submitOpen && (
        <div className="modal-backdrop" onClick={() => setSubmitOpen(false)}>
          <div
            className="modal-box"
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="submit-title" style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>
              确认交卷？
            </h2>
            <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0 }}>
              已答 {answeredCount} / {total} 题
              {unanswered > 0 ? `，还有 ${unanswered} 题未作答（未作答按缺失计，不计分）。` : "，全部题目已作答。"}
              交卷后计分一次算完并冻结，不能修改。
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 16, justifyContent: "flex-end" }}>
              <button type="button" className="btn" onClick={() => setSubmitOpen(false)}>
                继续作答
              </button>
              <button type="button" className="btn btn-primary" disabled={submitting} onClick={() => void doSubmit()}>
                {submitting ? "正在计分…" : "确认交卷"}
              </button>
            </div>
          </div>
        </div>
      )}
      <style jsx>{`
        @media (max-width: 768px) {
          .quiz-layout {
            flex-direction: column;
          }
          .quiz-nav {
            width: 100% !important;
          }
          .quiz-nav [data-nav-open="false"] {
            display: none;
          }
        }
        @media (min-width: 769px) {
          .quiz-nav .btn {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
