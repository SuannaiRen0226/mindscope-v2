"use client";

import { useState } from "react";
import { CheckCircle2, MessageSquareHeart, Star } from "lucide-react";
import { cn } from "@/lib/utils";

type LengthRating = "too_short" | "just_right" | "too_long";

export interface InitialFeedbackData {
  accuracyRating: number;
  lengthRating: string;
  experienceRating: number;
  comment: string | null;
}

const LENGTH_OPTIONS: Array<{ value: LengthRating; label: string }> = [
  { value: "too_short", label: "题量偏少" },
  { value: "just_right", label: "刚好合适" },
  { value: "too_long", label: "题量偏长" },
];

function StarPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-slate-700">{label}</p>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${label} ${star} 星`}
            className="rounded p-1 transition-transform hover:scale-110"
          >
            <Star
              className={cn(
                "h-5 w-5",
                star <= value
                  ? "fill-amber-400 text-amber-500"
                  : "text-slate-300"
              )}
            />
          </button>
        ))}
        <span className="ml-2 text-xs text-slate-500">{value} / 5</span>
      </div>
    </div>
  );
}

export function ReportFeedbackCard({
  sessionId,
  testTitle,
  initialFeedback,
}: {
  sessionId: string;
  testTitle: string;
  initialFeedback: InitialFeedbackData | null;
}) {
  const [accuracyRating, setAccuracyRating] = useState(
    initialFeedback?.accuracyRating ?? 4
  );
  const [experienceRating, setExperienceRating] = useState(
    initialFeedback?.experienceRating ?? 5
  );
  const [lengthRating, setLengthRating] = useState<LengthRating>(
    (initialFeedback?.lengthRating as LengthRating) || "just_right"
  );
  const [comment, setComment] = useState(initialFeedback?.comment ?? "");
  const [submitted, setSubmitted] = useState(Boolean(initialFeedback));
  const [editing, setEditing] = useState(!initialFeedback);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/reports/${sessionId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accuracyRating,
          lengthRating,
          experienceRating,
          comment: comment.trim() || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "提交反馈失败");
        return;
      }
      setSubmitted(true);
      setEditing(false);
    } catch {
      setErrorMsg("网络连接异常，未能保存反馈");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="no-print rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquareHeart className="h-4 w-4 text-accent-purple" />
          <h2 className="text-base font-semibold text-navy-900">
            体验与报告参考度反馈（帮助改进《{testTitle}》）
          </h2>
        </div>
        {submitted && !editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="text-xs font-medium text-navy-700 hover:underline"
          >
            修改反馈
          </button>
        )}
      </div>

      {submitted && !editing ? (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4 text-xs text-emerald-950">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>
            感谢您的真实反馈！已记录：报告符合度 {accuracyRating}/5 星 · 体验流畅度{" "}
            {experienceRating}/5 星 · 题量评价「
            {LENGTH_OPTIONS.find((o) => o.value === lengthRating)?.label}」。
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-5 sm:grid-cols-3">
            <StarPicker
              label="报告符合程度 / 参考价值"
              value={accuracyRating}
              onChange={setAccuracyRating}
            />
            <StarPicker
              label="答题交互流畅度"
              value={experienceRating}
              onChange={setExperienceRating}
            />
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-700">
                当前题量与耗时感受
              </p>
              <div className="flex flex-wrap gap-2">
                {LENGTH_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setLengthRating(opt.value)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      lengthRating === opt.value
                        ? "border-navy-900 bg-navy-900 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-mist-50"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              补充建议或题目槽点（可选，最多 500 字）
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="比如：哪几道题表意不够清楚、希望增加哪类解析、页面哪里还不够顺手..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none"
            />
          </div>

          {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-medium text-white hover:bg-navy-700 disabled:opacity-60"
            >
              {saving ? "正在保存..." : "提交反馈"}
            </button>
            {submitted && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="text-xs text-slate-500 hover:text-navy-900"
              >
                取消
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
