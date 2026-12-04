// MindScope V2.0 — memory stimulus presenter (Stage 3).
// Rules (non-negotiable):
// - Standard mode: the stimulus is shown for a fixed 6 s and CANNOT be
//   skipped early. Switching tabs only PAUSES the countdown; it never
//   resets it (elapsed time is kept and restored on resume).
// - Practice mode: the same stimulus, but the user may skip early with
//   "我记住了，开始答题". Only the first memory item of a session is
//   practice; the rest are standard.
// - Progress is persisted through onElapsed (throttled by the parent) so
//   a reload resumes from the saved elapsed time instead of restarting.
"use client";

import { useEffect, useRef, useState } from "react";

const STANDARD_SECONDS = 6;

interface Props {
  stimulus: string;
  stimulusClass?: string | null;
  mode: "practice" | "standard";
  /** Seconds already shown (restored from the session on resume). */
  initialElapsedSec?: number;
  onElapsed?: (seconds: number) => void;
  onDone: () => void;
}

export default function MemoryPresenter({
  stimulus,
  stimulusClass,
  mode,
  initialElapsedSec = 0,
  onElapsed,
  onDone,
}: Props) {
  const [elapsed, setElapsed] = useState(() => Math.min(initialElapsedSec, STANDARD_SECONDS));
  const [paused, setPaused] = useState(false);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const onElapsedRef = useRef(onElapsed);
  onElapsedRef.current = onElapsed;

  // Already fully shown (e.g. resumed after completion): skip immediately.
  useEffect(() => {
    if (mode === "standard" && initialElapsedSec >= STANDARD_SECONDS && !doneRef.current) {
      doneRef.current = true;
      onDoneRef.current();
    }
  }, [mode, initialElapsedSec]);

  // Pause on tab switch / window blur; resume (never reset) on return.
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    const onBlur = () => setPaused(true);
    const onFocus = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const standardDone = mode === "standard" && elapsed >= STANDARD_SECONDS;

  // Countdown: 100 ms ticks, paused state freezes the count.
  useEffect(() => {
    if (doneRef.current) return;
    if (standardDone) return;
    if (paused) return;
    const t = window.setInterval(() => {
      setElapsed((prev) => {
        const next = Math.min(prev + 0.1, STANDARD_SECONDS);
        onElapsedRef.current?.(Math.floor(next * 10) / 10);
        if (mode === "standard" && next >= STANDARD_SECONDS && !doneRef.current) {
          doneRef.current = true;
          window.setTimeout(() => onDoneRef.current(), 0);
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(t);
  }, [paused, mode, standardDone]);

  const remaining = Math.max(0, STANDARD_SECONDS - elapsed);
  const pct = Math.min(100, (elapsed / STANDARD_SECONDS) * 100);

  return (
    <div
      className="card-muted fade-in"
      role="region"
      aria-label="记忆呈现：请记住屏幕上的内容"
      style={{ padding: 20, textAlign: "center" }}
    >
      <p style={{ fontWeight: 700, margin: 0 }}>请记住下面出现的内容</p>
      <p className="muted" style={{ fontSize: 13, margin: "6px 0 0" }}>
        {mode === "practice"
          ? "练习呈现：记住后可以提前跳过，正式题目为固定 6 秒、不可提前跳过。"
          : "标准呈现：固定展示 6 秒，不可提前跳过；切换到其他标签只会暂停计时，不会重来。"}
      </p>
      <div
        aria-live="polite"
        style={{
          background: "var(--navy)",
          color: "#fff",
          borderRadius: 9,
          padding: "30px 18px",
          textAlign: "center",
          fontSize: "clamp(26px, 6vw, 38px)",
          letterSpacing: stimulusClass === "words" ? 4 : 10,
          fontWeight: 700,
          margin: "16px 0 6px",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {stimulus}
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={STANDARD_SECONDS}
        aria-valuenow={Math.floor(elapsed)}
        aria-label="记忆呈现进度"
        style={{ height: 6, borderRadius: 3, background: "var(--line)", overflow: "hidden", marginTop: 12 }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: "var(--accent)",
            transition: "width 100ms linear",
          }}
        />
      </div>
      <p className="muted" style={{ fontSize: 13, margin: "8px 0 0" }} aria-live="polite">
        {paused
          ? "已暂停（切换标签不会重置进度，回来后继续）"
          : mode === "standard"
            ? `剩余 ${remaining.toFixed(1)} 秒`
            : `已展示 ${elapsed.toFixed(1)} 秒（练习模式）`}
      </p>
      {mode === "practice" && (
        <button type="button" className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => { if (!doneRef.current) { doneRef.current = true; onDone(); } }}>
          我记住了，开始答题
        </button>
      )}
    </div>
  );
}
