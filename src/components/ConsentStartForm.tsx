"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Play, RotateCcw, Sparkles } from "lucide-react";
import { formatDuration } from "@/lib/utils";

interface ConsentStartFormProps {
  testSlug: string;
  activeSession: {
    id: string;
    currentIndex: number;
    elapsedSec: number;
  } | null;
}

export function ConsentStartForm({
  testSlug,
  activeSession,
}: ConsentStartFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function startSession(options: { resume?: boolean; forceNew?: boolean }) {
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          testSlug,
          acceptedPrivacy: true,
          confirmedAgeOrGuardian: true,
          isUnder14: false,
          guardianConsentConfirmed: false,
          resumeExisting: Boolean(options.resume),
          forceNew: Boolean(options.forceNew),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        session?: { id: string };
      };
      if (!res.ok || !data.session) {
        setErrorMsg(data.error || "启动测评失败，请稍后重试");
        return;
      }
      router.push(`/tests/${testSlug}/take?sessionId=${data.session.id}`);
    } catch {
      setErrorMsg("网络连接异常，未能初始化测评会话");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
        <Sparkles className="h-4 w-4 text-mist-500" />
        准备开始测评
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        无需注册，支持断点保存；作答过程不展示维度或对错提示，完成后即时生成个人分析报告。
      </p>

      {activeSession && (
        <div className="mt-4 rounded-xl border border-mist-200 bg-mist-50 p-4">
          <p className="text-sm font-medium text-navy-900">
            检测到未完成的作答进度
          </p>
          <p className="mt-1 text-xs text-slate-600">
            上次停留：第 {activeSession.currentIndex + 1} 题 · 累计用时{" "}
            {formatDuration(activeSession.elapsedSec)}
          </p>
          <div className="mt-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => startSession({ resume: true })}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-700 disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" />
              {loading ? "正在恢复上次进度..." : "继续上次作答"}
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="mt-4">
        <button
          type="button"
          disabled={loading}
          onClick={() => startSession({ forceNew: Boolean(activeSession) })}
          className={
            activeSession
              ? "inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-navy-900 transition-colors hover:bg-mist-50 disabled:opacity-60"
              : "inline-flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-700 disabled:opacity-60"
          }
        >
          {activeSession ? (
            <>
              <RotateCcw className="h-4 w-4" />
              {loading ? "正在准备新会话..." : "开启全新一次测评"}
            </>
          ) : (
            <>
              {loading ? "正在初始化题目..." : "立即开始测评"}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      <p className="mt-3.5 text-[11px] leading-relaxed text-slate-400">
        开始作答即表示同意数据仅用于本次报告生成，可在个人中心随时删除；本测评仅作自我探索，非临床医学诊断，未成年人建议在家长陪同下体验。
      </p>
    </div>
  );
}
