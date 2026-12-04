// MindScope V2.0 — add a question to a DRAFT version (Stage 5).
// Only rendered for DRAFT versions; the server also enforces it.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AddQuestionForm({ versionId, dimensionKeys }: { versionId: string; dimensionKeys: string[] }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [stem, setStem] = useState("");
  const [dim, setDim] = useState(dimensionKeys[0] ?? "");
  const [responseType, setResponseType] = useState("likert_5");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch(`/api/admin/versions/${versionId}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionCode: code, dimensionKey: dim, stem, responseType }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) setMsg(`新增失败：${j.error ?? res.status}`);
      else {
        setMsg(`已新增 ${j.questionCode}`);
        setCode("");
        setStem("");
        router.refresh();
      }
    } catch (e) {
      setMsg(`新增失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card" style={{ padding: 14, marginTop: 16 }}>
      <h3 style={{ margin: "0 0 8px" }}>向草稿新增题目</h3>
      <p className="muted" style={{ fontSize: 13, margin: "0 0 10px" }}>
        仅支持新增基础字段（李克特题无需选项；单选题/情境题请在新增后通过题库数据文件补齐选项并重新质检）。新题默认待复核（needs_review）。
      </p>
      <div style={{ display: "grid", gap: 8 }}>
        <label>题号 <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="如 BIG5-051" style={{ width: "100%" }} /></label>
        <label>题干 <textarea value={stem} onChange={(e) => setStem(e.target.value)} rows={2} style={{ width: "100%" }} /></label>
        <label>维度
          <select value={dim} onChange={(e) => setDim(e.target.value)} style={{ marginLeft: 6 }}>
            {dimensionKeys.map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>题型
          <select value={responseType} onChange={(e) => setResponseType(e.target.value)} style={{ marginLeft: 6 }}>
            <option value="likert_5">李克特 5 点</option>
            <option value="single_choice">单选题</option>
            <option value="forced_3">三选一</option>
            <option value="memory_choice">记忆选择</option>
          </select>
        </label>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button className="btn" disabled={busy || !code || !stem} onClick={submit}>新增题目</button>
          {msg && <span style={{ fontSize: 13 }}>{msg}</span>}
        </div>
      </div>
    </div>
  );
}
