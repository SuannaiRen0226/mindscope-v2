// MindScope V2.0 — inline question editor (Stage 5). Edits stem,
// explanation, source, reverse flag and difficulty via the guarded
// PATCH /api/admin/questions/[id]. The server rejects the call with
// 409 when the version is published-with-sessions.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type AdminQuestion = {
  id: string;
  questionCode: string;
  stem: string;
  enStem: string | null;
  responseType: string;
  difficulty: string | null;
  subDimension: string | null;
  reverseScored: boolean;
  explanation: string;
  source: string;
  designBasis: string;
  reviewStatus: string;
};

export function QuestionEditor({ q, editable }: { q: AdminQuestion; editable: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [stem, setStem] = useState(q.stem);
  const [enStem, setEnStem] = useState(q.enStem ?? "");
  const [explanation, setExplanation] = useState(q.explanation);
  const [source, setSource] = useState(q.source);
  const [reverseScored, setReverseScored] = useState(q.reverseScored);
  const [difficulty, setDifficulty] = useState(q.difficulty ?? "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch(`/api/admin/questions/${q.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stem,
          enStem: enStem === "" ? null : enStem,
          explanation,
          source,
          reverseScored,
          difficulty: difficulty === "" ? null : difficulty,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) setMsg(`保存失败：${j.error ?? res.status}`);
      else {
        setMsg("已保存");
        setOpen(false);
        router.refresh();
      }
    } catch (e) {
      setMsg(`保存失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`确定删除题目 ${q.questionCode} 吗？已有作答的题目不可删除。`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/questions/${q.id}`, { method: "DELETE" });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) setMsg(`删除失败：${j.error ?? res.status}`);
    else router.refresh();
    setBusy(false);
  }

  return (
    <div style={{ borderTop: "1px solid var(--line)", padding: "10px 0" }}>
      <div style={{ display: "flex", gap: 10, alignItems: "baseline", flexWrap: "wrap" }}>
        <strong>{q.questionCode}</strong>
        <span className="muted" style={{ fontSize: 13 }}>{q.responseType}{q.difficulty ? ` · ${q.difficulty}` : ""}{q.reverseScored ? " · 反向计分" : ""}</span>
        <span style={{ flex: 1 }}>{q.stem}</span>
        {editable && (
          <>
            <button className="btn" onClick={() => setOpen(!open)}>{open ? "收起" : "编辑"}</button>
            <button className="btn" disabled={busy} onClick={remove}>删除</button>
          </>
        )}
      </div>
      {q.enStem && <p className="muted" style={{ fontSize: 13, margin: "4px 0 0" }}>英文原文：{q.enStem}</p>}
      {open && editable && (
        <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
          <label>题干<textarea value={stem} onChange={(e) => setStem(e.target.value)} rows={2} style={{ width: "100%" }} /></label>
          <label>英文原文（可空）<input value={enStem} onChange={(e) => setEnStem(e.target.value)} style={{ width: "100%" }} /></label>
          <label>解析<textarea value={explanation} onChange={(e) => setExplanation(e.target.value)} rows={2} style={{ width: "100%" }} /></label>
          <label>来源<input value={source} onChange={(e) => setSource(e.target.value)} style={{ width: "100%" }} /></label>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input type="checkbox" checked={reverseScored} onChange={(e) => setReverseScored(e.target.checked)} /> 反向计分
          </label>
          <label>难度
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} style={{ marginLeft: 6 }}>
              <option value="">（无）</option>
              <option value="basic">基础</option>
              <option value="medium">标准</option>
              <option value="hard">进阶</option>
            </select>
          </label>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button className="btn" disabled={busy} onClick={save}>保存修改</button>
            {msg && <span style={{ fontSize: 13 }}>{msg}</span>}
          </div>
        </div>
      )}
      {msg && !open && <p style={{ fontSize: 13 }}>{msg}</p>}
    </div>
  );
}
