"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function ReportActionsClient({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function regenerate() {
    if (loading) return;
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/reports/${sessionId}/regenerate-ai`, {
        method: "POST",
      });
      if (!res.ok) {
        setStatusMsg("重新生成失败，请稍后重试");
        return;
      }
      setStatusMsg("已刷新最新分析内容");
      router.refresh();
    } catch {
      setStatusMsg("网络错误，未能重新生成");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="no-print flex items-center gap-2">
      <button
        type="button"
        onClick={regenerate}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-navy-900 shadow-xs transition-colors hover:bg-mist-50 disabled:opacity-60"
      >
        <RefreshCw className={`h-4 w-4 text-mist-500 ${loading ? "animate-spin" : ""}`} />
        <span>{loading ? "正在重新解读..." : "刷新 AI/规则解读"}</span>
      </button>
      {statusMsg && (
        <span className="text-xs text-slate-500">{statusMsg}</span>
      )}
    </div>
  );
}
