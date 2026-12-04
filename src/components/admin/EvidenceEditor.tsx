// MindScope V2.0 — evidence + reference editor for one version (Stage 5).
"use client";

import { useEffect, useState } from "react";

type Evidence = {
  id: string;
  theoryBasis: string;
  researchBasis: string;
  contentReview: string;
  ageApplicability: string;
  reliability: string;
  validity: string;
  norms: string;
  authorization: string;
  youthNotes: string;
};

type Reference = {
  id: string;
  title: string;
  authors: string;
  year: number | null;
  doi: string | null;
  url: string | null;
  sample: string;
  conclusion: string;
};

export function EvidenceEditor({ versionId }: { versionId: string }) {
  const [ev, setEv] = useState<Evidence | null>(null);
  const [refs, setRefs] = useState<Reference[]>([]);
  const [msg, setMsg] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newAuthors, setNewAuthors] = useState("");

  async function load() {
    const [eRes, rRes] = await Promise.all([
      fetch(`/api/admin/evidence?versionId=${versionId}`),
      fetch(`/api/admin/references?versionId=${versionId}`),
    ]);
    const eJson = await eRes.json();
    const rJson = await rRes.json();
    setEv(eJson.evidence?.[0] ?? null);
    setRefs(rJson.references ?? []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [versionId]);

  async function saveEvidence() {
    if (!ev) return;
    const res = await fetch(`/api/admin/evidence/${ev.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ev),
    });
    const j = await res.json().catch(() => ({}));
    setMsg(res.ok ? "证据已保存" : `保存失败：${j.error ?? res.status}`);
  }

  async function addReference() {
    const res = await fetch("/api/admin/references", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ testVersionId: versionId, title: newTitle, authors: newAuthors }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) setMsg(`新增文献失败：${j.error ?? res.status}`);
    else {
      setNewTitle("");
      setNewAuthors("");
      setMsg("文献已新增");
      load();
    }
  }

  async function deleteReference(id: string) {
    if (!window.confirm("确定删除这条文献吗？")) return;
    await fetch(`/api/admin/references/${id}`, { method: "DELETE" });
    load();
  }

  if (!ev) return <p className="muted">该版本暂无证据记录（种子数据应已为每个已发布版本生成一条；若缺失请检查种子）。</p>;

  const fields: [keyof Evidence, string][] = [
    ["theoryBasis", "理论依据"],
    ["researchBasis", "研究依据"],
    ["contentReview", "内容审查"],
    ["ageApplicability", "年龄适用性"],
    ["reliability", "信度（无验证数据时写“暂无经过验证的数据”，禁止编造）"],
    ["validity", "效度（同上）"],
    ["norms", "常模（同上）"],
    ["authorization", "授权说明"],
    ["youthNotes", "青少年适用说明"],
  ];

  return (
    <div>
      {fields.map(([key, label]) => (
        <label key={key} style={{ display: "block", marginBottom: 10 }}>
          {label}
          <textarea
            value={ev[key]}
            onChange={(e) => setEv({ ...ev, [key]: e.target.value })}
            rows={2}
            style={{ width: "100%" }}
          />
        </label>
      ))}
      <button className="btn" onClick={saveEvidence}>保存证据说明</button>
      {msg && <span style={{ fontSize: 13, marginLeft: 8 }}>{msg}</span>}

      <h3 style={{ marginTop: 24 }}>文献（{refs.length}）</h3>
      {refs.map((r) => (
        <div key={r.id} style={{ borderTop: "1px solid var(--line)", padding: "8px 0", display: "flex", gap: 10, alignItems: "baseline", flexWrap: "wrap" }}>
          <span style={{ flex: 1 }}>
            {r.title} <span className="muted">— {r.authors}{r.year ? `（${r.year}）` : ""}</span>
          </span>
          <button className="btn" onClick={() => deleteReference(r.id)}>删除</button>
        </div>
      ))}
      <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
        <label>新增文献标题 <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} style={{ width: "100%" }} /></label>
        <label>作者 <input value={newAuthors} onChange={(e) => setNewAuthors(e.target.value)} style={{ width: "100%" }} /></label>
        <div>
          <button className="btn" disabled={!newTitle} onClick={addReference}>新增文献</button>
        </div>
      </div>
    </div>
  );
}
