"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  FileText,
  Layers,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { cn, formatDateTime, formatDuration } from "@/lib/utils";

interface AdminTestItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  evidenceTier: string;
  isPublished: boolean;
  activeVersionId: string | null;
  questionCount: number;
  dimensions: Array<{ code: string; name: string; shortName: string }>;
  versions: Array<{
    id: string;
    versionNumber: number;
    changelog: string;
    createdBy: string;
    createdAt: string;
  }>;
  evidence: {
    reliabilityCronbachAlpha: string;
    reliabilityMcdonaldsOmega: string;
    testRetestReliability: string;
    validityContent: string;
    validityConstruct: string;
    normSource: string;
    normSampleSize: string;
    normVerified: boolean;
  } | null;
  references: Array<{
    id: string;
    citation: string;
    authors: string;
    year: string;
    title: string;
    journalOrPublisher: string;
    doiOrUrl: string | null;
    relevanceNote: string;
  }>;
}

interface AdminQuestionItem {
  id: string;
  dimensionCode: string;
  questionType: string;
  assessmentMode: string;
  prompt: string;
  difficulty: string | null;
  reverseScored: boolean;
  weight: number;
  explanation: string | null;
  options: Array<{
    id: string;
    label: string;
    text: string;
    value: number;
    pole: string | null;
    isCorrect: boolean;
  }>;
}

interface AdminPsychometricSummary {
  status: "INSUFFICIENT_SAMPLE" | "OK";
  n: number;
  minN?: number;
  note?: string;
  overallCronbachAlpha?: number | null;
  scopeNote?: string;
  byDimension?: Array<{
    dimensionCode: string;
    itemCount: number;
    cronbachAlpha: number | null;
  }>;
}

interface AdminStats {
  totalTests: number;
  totalSessions: number;
  completedSessions: number;
  totalResults: number;
  avgElapsedSec: number;
  minPsychometricSampleN?: number;
  privacyNote: string;
  byTest: Array<{
    testId: string;
    slug: string;
    title: string;
    activeVersionNumber?: number;
    totalSessions: number;
    completedSessions: number;
    activeVersionCompleted?: number;
    avgElapsedSec: number;
    psychometrics?: AdminPsychometricSummary;
  }>;
  feedbackSummary?: {
    totalFeedbacks: number;
    avgAccuracy: number;
    avgExperience: number;
    lengthCounts: {
      too_short: number;
      just_right: number;
      too_long: number;
    };
    byTestFeedback: Array<{
      testSlug: string;
      count: number;
      avgAccuracy: number;
      avgExperience: number;
      lengthCounts: {
        too_short: number;
        just_right: number;
        too_long: number;
      };
    }>;
    recentComments: Array<{
      id: string;
      testSlug: string;
      accuracyRating: number;
      lengthRating: string;
      experienceRating: number;
      comment: string;
      createdAt: string;
    }>;
  };
}

interface AuditLogItem {
  id: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  versionTag: string | null;
  summary: string;
  sourceNote: string;
  createdAt: string;
}

export function AdminConsoleClient({ adminEmail }: { adminEmail: string }) {
  const [tab, setTab] = useState<"tests" | "questions" | "evidence" | "stats">(
    "tests"
  );
  const [tests, setTests] = useState<AdminTestItem[]>([]);
  const [selectedTestId, setSelectedTestId] = useState<string>("");
  const [questions, setQuestions] = useState<AdminQuestionItem[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // 编辑题目弹窗状态
  const [editingQ, setEditingQ] = useState<AdminQuestionItem | null>(null);
  const [editPrompt, setEditPrompt] = useState("");
  const [editWeight, setEditWeight] = useState(1);
  const [editReverse, setEditReverse] = useState(false);
  const [editExplanation, setEditExplanation] = useState("");

  // 新增题目状态
  const [showNewQ, setShowNewQ] = useState(false);
  const [newDimCode, setNewDimCode] = useState("");
  const [newPrompt, setNewPrompt] = useState("");
  const [newMode, setNewMode] = useState<
    "objective_task" | "self_report" | "situational_preference"
  >("objective_task");
  const [newDiff, setNewDiff] = useState<"basic" | "medium" | "hard">("medium");
  const [newOptA, setNewOptA] = useState("选项 A");
  const [newOptB, setNewOptB] = useState("选项 B");
  const [newCorrectLabel, setNewCorrectLabel] = useState<"A" | "B">("A");

  // 测量学证据编辑字段
  const [evAlpha, setEvAlpha] = useState("");
  const [evOmega, setEvOmega] = useState("");
  const [evNormSource, setEvNormSource] = useState("");
  const [evNote, setEvNote] = useState("");

  // 新增文献表单
  const [refTitle, setRefTitle] = useState("");
  const [refAuthors, setRefAuthors] = useState("");
  const [refYear, setRefYear] = useState("2025");
  const [refJournal, setRefJournal] = useState("");
  const [refDoi, setRefDoi] = useState("");
  const [refRel, setRefRel] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, sRes, lRes] = await Promise.all([
        fetch("/api/admin/tests"),
        fetch("/api/admin/stats"),
        fetch("/api/admin/audit-logs"),
      ]);
      if (tRes.ok) {
        const tData = (await tRes.json()) as { tests: AdminTestItem[] };
        setTests(tData.tests);
        if (tData.tests.length > 0 && !selectedTestId) {
          setSelectedTestId(tData.tests[0].id);
        }
      }
      if (sRes.ok) {
        const sData = (await sRes.json()) as {
          deidentifiedSummary: AdminStats;
        };
        setStats(sData.deidentifiedSummary);
      }
      if (lRes.ok) {
        const lData = (await lRes.json()) as { logs: AuditLogItem[] };
        setLogs(lData.logs);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedTestId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const loadQuestions = useCallback(async (testId: string) => {
    if (!testId) return;
    const res = await fetch(
      `/api/admin/questions?testId=${encodeURIComponent(testId)}`
    );
    if (res.ok) {
      const data = (await res.json()) as { questions: AdminQuestionItem[] };
      setQuestions(data.questions);
    }
  }, []);

  useEffect(() => {
    if (selectedTestId) {
      loadQuestions(selectedTestId);
      const t = tests.find((x) => x.id === selectedTestId);
      if (t) {
        setNewDimCode(t.dimensions[0]?.code || "general");
        setEvAlpha(t.evidence?.reliabilityCronbachAlpha || "");
        setEvOmega(t.evidence?.reliabilityMcdonaldsOmega || "");
        setEvNormSource(t.evidence?.normSource || "");
      }
    }
  }, [selectedTestId, tests, loadQuestions]);

  const currentTest = tests.find((t) => t.id === selectedTestId) ?? null;

  async function togglePublish(t: AdminTestItem) {
    const res = await fetch("/api/admin/tests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        testId: t.id,
        isPublished: !t.isPublished,
        sourceNote: "toggle_publish_status",
      }),
    });
    if (res.ok) {
      setNotice(`已更新《${t.title}》发布状态`);
      await loadAll();
    }
  }

  async function saveQuestionEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingQ || !selectedTestId) return;
    const res = await fetch("/api/admin/questions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        testId: selectedTestId,
        questionId: editingQ.id,
        prompt: editPrompt,
        weight: Number(editWeight) || 1,
        reverseScored: editReverse,
        explanation: editExplanation,
        sourceNote: "admin_question_edit",
      }),
    });
    const data = (await res.json()) as {
      newVersionNumber?: number;
      error?: string;
    };
    if (res.ok) {
      setEditingQ(null);
      setNotice(
        `题目已修改，系统自动生成新版本 v${data.newVersionNumber}（旧版历史报告不受影响）`
      );
      await loadAll();
      await loadQuestions(selectedTestId);
    } else {
      setNotice(data.error || "保存失败");
    }
  }

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTestId) return;
    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        testId: selectedTestId,
        dimensionCode: newDimCode,
        questionType: "cognitive_mcq",
        assessmentMode: newMode,
        prompt: newPrompt,
        difficulty: newDiff,
        reverseScored: false,
        weight: 1,
        options: [
          {
            label: "A",
            text: newOptA,
            value: newCorrectLabel === "A" ? 1 : 0,
            isCorrect: newCorrectLabel === "A",
          },
          {
            label: "B",
            text: newOptB,
            value: newCorrectLabel === "B" ? 1 : 0,
            isCorrect: newCorrectLabel === "B",
          },
        ],
        sourceNote: "admin_create_question",
      }),
    });
    const data = (await res.json()) as {
      newVersionNumber?: number;
      error?: string;
    };
    if (res.ok) {
      setShowNewQ(false);
      setNewPrompt("");
      setNotice(`已新增题目并自动生成新版本 v${data.newVersionNumber}`);
      await loadAll();
      await loadQuestions(selectedTestId);
    } else {
      setNotice(data.error || "新增失败");
    }
  }

  async function handleDeleteQuestion(qId: string) {
    if (!selectedTestId) return;
    const res = await fetch(
      `/api/admin/questions?testId=${encodeURIComponent(selectedTestId)}&questionId=${encodeURIComponent(qId)}`,
      { method: "DELETE" }
    );
    const data = (await res.json()) as { newVersionNumber?: number };
    if (res.ok) {
      setNotice(`已从新版本 v${data.newVersionNumber} 移除题目`);
      await loadAll();
      await loadQuestions(selectedTestId);
    }
  }

  async function handleSaveEvidence(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTestId) return;
    const res = await fetch("/api/admin/evidence", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        testId: selectedTestId,
        reliabilityCronbachAlpha: evAlpha,
        reliabilityMcdonaldsOmega: evOmega,
        normSource: evNormSource,
        sourceNote: evNote || "admin_evidence_update",
      }),
    });
    if (res.ok) {
      setNotice("已更新心理测量学元数据并记录审计日志");
      await loadAll();
    }
  }

  async function handleAddReference(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTestId) return;
    const citation = `${refAuthors} (${refYear}). ${refTitle}. ${refJournal}.`;
    const res = await fetch("/api/admin/references", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        testId: selectedTestId,
        citation,
        authors: refAuthors,
        year: refYear,
        title: refTitle,
        journalOrPublisher: refJournal,
        doiOrUrl: refDoi || null,
        relevanceNote: refRel,
      }),
    });
    if (res.ok) {
      setRefTitle("");
      setRefAuthors("");
      setRefJournal("");
      setRefDoi("");
      setRefRel("");
      setNotice("参考文献已入库");
      await loadAll();
    }
  }

  async function handleDeleteRef(id: string) {
    const res = await fetch(
      `/api/admin/references?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setNotice("已移除该文献条目");
      await loadAll();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <p className="text-xs font-medium text-mist-600">
            管理员控制台 · {adminEmail}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-navy-900">
            测评题库、版本控制与测量学证据管理
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "tests", label: "测评与版本", icon: Layers },
            { id: "questions", label: "题库 CRUD", icon: FileText },
            { id: "evidence", label: "证据与文献", icon: BookOpen },
            { id: "stats", label: "统计与审计", icon: Activity },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as typeof tab)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                tab === id
                  ? "bg-navy-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-mist-50"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
          {notice}
        </div>
      )}

      {/* 测评选择器（供题库与证据管理共用） */}
      {(tab === "questions" || tab === "evidence") && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
          <span className="font-semibold text-slate-600">当前操作测评：</span>
          {tests.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTestId(t.id)}
              className={cn(
                "rounded-md px-3 py-1 font-medium",
                selectedTestId === t.id
                  ? "bg-mist-100 text-navy-900 ring-1 ring-navy-700"
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              {t.title}（v{t.versions[0]?.versionNumber ?? 1} · {t.questionCount}题）
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          正在加载后台数据...
        </div>
      ) : (
        <>
          {/* Tab 1: 测评与版本历史 */}
          {tab === "tests" && (
            <div className="space-y-4">
              {tests.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-navy-900">
                          {t.title}
                        </h3>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                            t.isPublished
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          )}
                        >
                          {t.isPublished ? "已发布" : "草稿/已下架"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        slug: {t.slug} · 当前题量 {t.questionCount} 题 · 版本数{" "}
                        {t.versions.length}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePublish(t)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-mist-50"
                    >
                      {t.isPublished ? "下架" : "立即发布"}
                    </button>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="mb-2 text-xs font-semibold text-slate-500">
                      版本修订记录（历史报告严格锁定对应版本）：
                    </p>
                    <div className="space-y-1.5 text-xs text-slate-600">
                      {t.versions.slice(0, 5).map((v) => (
                        <div
                          key={v.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded bg-slate-50 px-3 py-1.5"
                        >
                          <span>
                            <strong>v{v.versionNumber}</strong> — {v.changelog}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {v.createdBy} · {formatDateTime(v.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 2: 题库管理 */}
          {tab === "questions" && currentTest && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  提示：任意新增、修改或删除题目都会自动创建新版本（当前版本 v
                  {currentTest.versions[0]?.versionNumber ?? 1}），保障旧报告可追溯。
                </p>
                <button
                  type="button"
                  onClick={() => setShowNewQ((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  新增题目
                </button>
              </div>

              {showNewQ && (
                <form
                  onSubmit={handleAddQuestion}
                  className="space-y-3 rounded-2xl border border-mist-200 bg-mist-50/60 p-5 text-xs"
                >
                  <p className="font-semibold text-navy-900">
                    向《{currentTest.title}》新增题目（将自动递增版本号）
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <select
                      value={newDimCode}
                      onChange={(e) => setNewDimCode(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                    >
                      {currentTest.dimensions.map((d) => (
                        <option key={d.code} value={d.code}>
                          {d.shortName} ({d.code})
                        </option>
                      ))}
                    </select>
                    <select
                      value={newMode}
                      onChange={(e) =>
                        setNewMode(e.target.value as typeof newMode)
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                    >
                      <option value="objective_task">客观任务 (objective)</option>
                      <option value="self_report">主观自评 (self_report)</option>
                      <option value="situational_preference">
                        情境偏好 (preference)
                      </option>
                    </select>
                    <select
                      value={newDiff}
                      onChange={(e) =>
                        setNewDiff(e.target.value as typeof newDiff)
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                    >
                      <option value="basic">基础梯度</option>
                      <option value="medium">中等梯度</option>
                      <option value="hard">高难梯度</option>
                    </select>
                  </div>
                  <textarea
                    required
                    value={newPrompt}
                    onChange={(e) => setNewPrompt(e.target.value)}
                    placeholder="输入题目题干内容..."
                    rows={2}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5"
                  />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      value={newOptA}
                      onChange={(e) => setNewOptA(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                      placeholder="选项 A 文案"
                    />
                    <input
                      value={newOptB}
                      onChange={(e) => setNewOptB(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                      placeholder="选项 B 文案"
                    />
                    <select
                      value={newCorrectLabel}
                      onChange={(e) =>
                        setNewCorrectLabel(e.target.value as "A" | "B")
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                    >
                      <option value="A">正确答案：A</option>
                      <option value="B">正确答案：B</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-navy-900 px-4 py-1.5 font-medium text-white"
                    >
                      确认新增并生成新版本
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewQ(false)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5"
                    >
                      取消
                    </button>
                  </div>
                </form>
              )}

              {editingQ && (
                <form
                  onSubmit={saveQuestionEdit}
                  className="space-y-3 rounded-2xl border border-navy-700 bg-white p-5 text-xs shadow-sm"
                >
                  <p className="font-semibold text-navy-900">
                    编辑题目（保存将自动生成新测评版本）
                  </p>
                  <textarea
                    required
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    rows={3}
                    className="w-full rounded-lg border border-slate-200 p-2.5"
                  />
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-1.5">
                      权重：
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={editWeight}
                        onChange={(e) => setEditWeight(Number(e.target.value))}
                        className="w-20 rounded border border-slate-200 px-2 py-1"
                      />
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={editReverse}
                        onChange={(e) => setEditReverse(e.target.checked)}
                      />
                      反向计分题 (reverseScored)
                    </label>
                  </div>
                  <textarea
                    value={editExplanation}
                    onChange={(e) => setEditExplanation(e.target.value)}
                    placeholder="答案解析（可选）"
                    rows={2}
                    className="w-full rounded-lg border border-slate-200 p-2.5"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-navy-900 px-4 py-1.5 font-medium text-white"
                    >
                      保存修改并发布新版
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingQ(null)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5"
                    >
                      取消
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                {questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span className="font-semibold text-navy-900">
                          #{idx + 1}
                        </span>
                        <span className="rounded bg-mist-100 px-1.5 py-0.5 text-navy-700">
                          {q.dimensionCode}
                        </span>
                        <span>{q.assessmentMode}</span>
                        {q.difficulty && <span>难度：{q.difficulty}</span>}
                        <span>权重：{q.weight}</span>
                        {q.reverseScored && (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-amber-800">
                            反向计分
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-navy-900">
                        {q.prompt}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingQ(q);
                          setEditPrompt(q.prompt);
                          setEditWeight(q.weight);
                          setEditReverse(q.reverseScored);
                          setEditExplanation(q.explanation || "");
                        }}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs text-navy-900 hover:bg-mist-50"
                      >
                        <Pencil className="h-3 w-3" />
                        编辑
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: 测量学证据与文献 */}
          {tab === "evidence" && currentTest && (
            <div className="grid gap-6 lg:grid-cols-2">
              <form
                onSubmit={handleSaveEvidence}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-xs"
              >
                <h3 className="text-base font-semibold text-navy-900">
                  更新测量学信效度与常模状态
                </h3>
                <div>
                  <label className="font-medium text-slate-700">
                    Cronbach&apos;s Alpha 状态
                  </label>
                  <input
                    value={evAlpha}
                    onChange={(e) => setEvAlpha(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-medium text-slate-700">
                    McDonald&apos;s Omega 状态
                  </label>
                  <input
                    value={evOmega}
                    onChange={(e) => setEvOmega(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-medium text-slate-700">
                    常模来源说明（未验证请保持诚实标注）
                  </label>
                  <input
                    value={evNormSource}
                    onChange={(e) => setEvNormSource(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-medium text-slate-700">
                    审计依据备注 (Source Note)
                  </label>
                  <input
                    value={evNote}
                    onChange={(e) => setEvNote(e.target.value)}
                    placeholder="填写研究依据或更新说明"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-navy-900 px-4 py-2 font-medium text-white hover:bg-navy-700"
                >
                  保存测量学更新
                </button>
              </form>

              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-xs">
                <h3 className="text-base font-semibold text-navy-900">
                  管理关联参考文献（{currentTest.references.length} 篇）
                </h3>
                <div className="space-y-2">
                  {currentTest.references.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3"
                    >
                      <p className="text-navy-900">{r.citation}</p>
                      <button
                        type="button"
                        onClick={() => handleDeleteRef(r.id)}
                        className="shrink-0 text-red-600 hover:underline"
                      >
                        移除
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddReference}
                  className="space-y-2.5 border-t border-slate-100 pt-4"
                >
                  <p className="font-semibold text-navy-900">添加权威参考文献</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      required
                      value={refAuthors}
                      onChange={(e) => setRefAuthors(e.target.value)}
                      placeholder="作者（如 Carroll, J. B.）"
                      className="rounded border border-slate-200 px-2.5 py-1.5"
                    />
                    <input
                      required
                      value={refYear}
                      onChange={(e) => setRefYear(e.target.value)}
                      placeholder="年份"
                      className="rounded border border-slate-200 px-2.5 py-1.5"
                    />
                  </div>
                  <input
                    required
                    value={refTitle}
                    onChange={(e) => setRefTitle(e.target.value)}
                    placeholder="论文或专著标题"
                    className="w-full rounded border border-slate-200 px-2.5 py-1.5"
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      required
                      value={refJournal}
                      onChange={(e) => setRefJournal(e.target.value)}
                      placeholder="期刊或出版社"
                      className="rounded border border-slate-200 px-2.5 py-1.5"
                    />
                    <input
                      value={refDoi}
                      onChange={(e) => setRefDoi(e.target.value)}
                      placeholder="DOI 或 URL（可选）"
                      className="rounded border border-slate-200 px-2.5 py-1.5"
                    />
                  </div>
                  <input
                    required
                    value={refRel}
                    onChange={(e) => setRefRel(e.target.value)}
                    placeholder="与本测评的相关性说明"
                    className="w-full rounded border border-slate-200 px-2.5 py-1.5"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-navy-900 px-4 py-1.5 font-medium text-white"
                  >
                    添加文献记录
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Tab 4: 去标识化统计与审计日志 */}
          {tab === "stats" && (
            <div className="space-y-6">
              {stats && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-navy-900">
                      去标识化运行聚合统计
                    </h3>
                    <span className="text-xs text-slate-500">
                      {stats.privacyNote}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-4">
                    <div className="rounded-xl bg-mist-50 p-4">
                      <p className="text-xs text-slate-500">已发布测评数</p>
                      <p className="mt-1 text-2xl font-bold text-navy-900">
                        {stats.totalTests}
                      </p>
                    </div>
                    <div className="rounded-xl bg-mist-50 p-4">
                      <p className="text-xs text-slate-500">累计会话总数</p>
                      <p className="mt-1 text-2xl font-bold text-navy-900">
                        {stats.totalSessions}
                      </p>
                    </div>
                    <div className="rounded-xl bg-mist-50 p-4">
                      <p className="text-xs text-slate-500">已完成报告数</p>
                      <p className="mt-1 text-2xl font-bold text-navy-900">
                        {stats.completedSessions}
                      </p>
                    </div>
                    <div className="rounded-xl bg-mist-50 p-4">
                      <p className="text-xs text-slate-500">平均完成时长</p>
                      <p className="mt-1 text-2xl font-bold text-navy-900">
                        {formatDuration(stats.avgElapsedSec)}
                      </p>
                    </div>
                  </div>

                  {/* 各测评实时样本量与 N>=30 心理测量学探索门禁看板 */}
                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <h4 className="text-sm font-semibold text-navy-900">
                      各测评当前版本实证样本与信度探索看板（门槛 N ≥ {stats.minPsychometricSampleN ?? 30}）
                    </h4>
                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-2 pr-3 font-medium">测评</th>
                            <th className="py-2 pr-3 font-medium">活跃版本</th>
                            <th className="py-2 pr-3 font-medium">已完成 / 总会话</th>
                            <th className="py-2 pr-3 font-medium">平均耗时</th>
                            <th className="py-2 font-medium">N≥30 测量学探索状态</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {stats.byTest.map((row) => (
                            <tr key={row.testId}>
                              <td className="py-2.5 pr-3 font-medium text-navy-900">
                                {row.title}
                              </td>
                              <td className="py-2.5 pr-3 text-slate-600">
                                v{row.activeVersionNumber ?? 1}
                              </td>
                              <td className="py-2.5 pr-3 text-slate-600">
                                {row.completedSessions} / {row.totalSessions}
                              </td>
                              <td className="py-2.5 pr-3 text-slate-600">
                                {formatDuration(row.avgElapsedSec)}
                              </td>
                              <td className="py-2.5">
                                {row.psychometrics?.status === "OK" ? (
                                  <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">
                                    已达标 N={row.psychometrics.n} · 整体 α=
                                    {row.psychometrics.overallCronbachAlpha ?? "—"}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-amber-900">
                                    锁定中 N={row.psychometrics?.n ?? 0} /{" "}
                                    {row.psychometrics?.minN ?? 30}（样本不足，不输出统计值）
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {stats?.feedbackSummary && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-navy-900">
                      用户报告与题量体验反馈汇总（去标识化）
                    </h3>
                    <span className="text-xs text-slate-500">
                      累计收到 {stats.feedbackSummary.totalFeedbacks} 条评分反馈
                    </span>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-4">
                    <div className="rounded-xl bg-mist-50 p-4">
                      <p className="text-xs text-slate-500">报告符合/参考度均分</p>
                      <p className="mt-1 text-2xl font-bold text-navy-900">
                        {stats.feedbackSummary.avgAccuracy || "—"} / 5
                      </p>
                    </div>
                    <div className="rounded-xl bg-mist-50 p-4">
                      <p className="text-xs text-slate-500">作答流畅体验均分</p>
                      <p className="mt-1 text-2xl font-bold text-navy-900">
                        {stats.feedbackSummary.avgExperience || "—"} / 5
                      </p>
                    </div>
                    <div className="rounded-xl bg-mist-50 p-4 sm:col-span-2">
                      <p className="text-xs text-slate-500">题量长度体感分布</p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-navy-900">
                        <span className="rounded bg-white px-2.5 py-1 shadow-2xs">
                          偏少：{stats.feedbackSummary.lengthCounts.too_short}
                        </span>
                        <span className="rounded bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                          刚好合适：{stats.feedbackSummary.lengthCounts.just_right}
                        </span>
                        <span className="rounded bg-amber-50 px-2.5 py-1 text-amber-900">
                          偏长：{stats.feedbackSummary.lengthCounts.too_long}
                        </span>
                      </div>
                    </div>
                  </div>

                  {stats.feedbackSummary.recentComments.length > 0 && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <h4 className="mb-3 text-xs font-semibold text-slate-700">
                        近期匿名反馈建议（最近 {stats.feedbackSummary.recentComments.length} 条）
                      </h4>
                      <div className="max-h-72 space-y-2 overflow-y-auto pr-1 text-xs">
                        {stats.feedbackSummary.recentComments.map((c) => (
                          <div
                            key={c.id}
                            className="rounded-lg border border-slate-100 bg-slate-50/70 p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                              <span className="font-medium text-navy-800">
                                {c.testSlug} · 符合 {c.accuracyRating}★ · 体验{" "}
                                {c.experienceRating}★ ·{" "}
                                {c.lengthRating === "too_short"
                                  ? "题量偏少"
                                  : c.lengthRating === "too_long"
                                    ? "题量偏长"
                                    : "题量刚好"}
                              </span>
                              <span>{formatDateTime(c.createdAt)}</span>
                            </div>
                            <p className="mt-1.5 leading-relaxed text-slate-700">
                              {c.comment}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
                <h3 className="text-base font-semibold text-navy-900">
                  本地持久化归档与去标识化数据导出
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-amber-950">
                  所有答题明细、评分与用户反馈均默认保存在本地数据目录{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                    ./data/pgdata
                  </code>{" "}
                  （若接入外部 PostgreSQL 则存放在对应库中）。该目录与{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                    .env
                  </code>{" "}
                  均已列入 <code className="font-mono">.gitignore</code>，切勿提交到 GitHub 公共仓库以免泄露用户隐私与密钥。如需分析样本数据，请通过下方按钮导出纯去标识化包（仅含 12 位 SHA-256 会话哈希、题项选项值与反馈评分）：
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5 text-xs">
                  <a
                    href="/api/admin/export?type=responses&format=json"
                    download
                    className="rounded-lg bg-navy-900 px-3.5 py-2 font-medium text-white hover:bg-navy-700"
                  >
                    导出答卷数据 (JSON)
                  </a>
                  <a
                    href="/api/admin/export?type=responses&format=csv"
                    download
                    className="rounded-lg border border-navy-900 bg-white px-3.5 py-2 font-medium text-navy-900 hover:bg-mist-50"
                  >
                    导出答卷明细 (CSV / Excel)
                  </a>
                  <a
                    href="/api/admin/export?type=feedbacks&format=json"
                    download
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-medium text-slate-700 hover:bg-mist-50"
                  >
                    导出反馈数据 (JSON)
                  </a>
                  <a
                    href="/api/admin/export?type=feedbacks&format=csv"
                    download
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-medium text-slate-700 hover:bg-mist-50"
                  >
                    导出反馈明细 (CSV / Excel)
                  </a>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="mb-4 text-base font-semibold text-navy-900">
                  后台变更审计日志（最近 {logs.length} 条）
                </h3>
                <div className="space-y-2 text-xs">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <div>
                        <span className="rounded bg-navy-900 px-1.5 py-0.5 text-[10px] font-medium text-white">
                          {log.action}
                        </span>
                        {log.versionTag && (
                          <span className="ml-1.5 rounded bg-mist-100 px-1.5 py-0.5 text-[10px] font-medium text-navy-700">
                            {log.versionTag}
                          </span>
                        )}
                        <span className="ml-2 text-navy-900">{log.summary}</span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {log.actorEmail} · {formatDateTime(log.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
