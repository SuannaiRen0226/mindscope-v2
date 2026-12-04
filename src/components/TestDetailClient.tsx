// MindScope V2.0 — test detail start flow (Stage 3, client island).
// Cognitive: pick 48/64/80. If an unfinished session exists and the user
// picks a different form (or starts a fresh run), a second confirmation
// is required — starting anew abandons the unfinished session's answers.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Props {
  slug: string;
  testName: string;
  forms: Record<string, { name: string; desc: string }> | null;
  unfinished: { id: string; formCode: string; updatedAt: string } | null;
}

export default function TestDetailClient({ slug, testName, forms, unfinished }: Props) {
  const router = useRouter();
  const formCodes = forms ? Object.keys(forms) : [];
  const [formCode, setFormCode] = useState(formCodes[1] ?? formCodes[0] ?? "");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsConfirm =
    unfinished !== null && (forms === null || formCode !== unfinished.formCode);

  const start = async () => {
    setStarting(true);
    setError(null);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, formCode: forms ? formCode : undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `创建会话失败（${res.status}）`);
      router.push(`/quiz/${data.sessionId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStarting(false);
    }
  };

  const onStartClick = () => {
    if (needsConfirm) setConfirmOpen(true);
    else void start();
  };

  return (
    <section className="card" style={{ padding: 16, marginTop: 16 }} aria-label="开始测评">
      {forms && (
        <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>选择试卷</legend>
          <p className="muted" style={{ fontSize: 13, margin: "0 0 10px", lineHeight: 1.7 }}>
            三种试卷未经等值性验证，原始分不可直接比较；本测评不换算 IQ，不提供百分位。
          </p>
          <div style={{ display: "grid", gap: 8 }} role="radiogroup" aria-label="选择试卷">
            {formCodes.map((code) => (
              <button
                key={code}
                type="button"
                className="opt-btn"
                role="radio"
                aria-checked={formCode === code}
                onClick={() => setFormCode(code)}
              >
                <span aria-hidden="true">{formCode === code ? "●" : "○"}</span>
                <span>
                  <strong>{forms[code].name}</strong>
                  <span className="muted" style={{ display: "block", fontSize: 13 }}>
                    {forms[code].desc}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap", alignItems: "center" }}>
        <button type="button" className="btn btn-primary" onClick={onStartClick} disabled={starting}>
          {starting ? "正在创建会话…" : unfinished ? "重新开始一次新的测评" : `开始${testName}`}
        </button>
        <span className="muted" style={{ fontSize: 13 }}>
          匿名作答，中途离开可断点续答；计时可暂停。
        </span>
      </div>
      {error && (
        <p role="alert" style={{ color: "var(--bad)", marginTop: 10 }}>
          {error}
        </p>
      )}

      {confirmOpen && (
        <div className="modal-backdrop" onClick={() => setConfirmOpen(false)}>
          <div
            className="modal-box"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="confirm-title" style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>
              确认重新开始？
            </h2>
            <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0 }}>
              你已有一次未完成的作答（试卷{" "}
              {unfinished && forms ? (forms[unfinished.formCode]?.name ?? unfinished.formCode) : "当前试卷"}
              ）。重新开始将新建一次测评，未完成的那次作答会保留在断点续答入口，但不会与新作答合并计分。
            </p>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>
              如需继续旧作答，请点<Link href={`/quiz/${unfinished?.id ?? ""}`}>继续未完成的作答</Link>。
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 16, justifyContent: "flex-end" }}>
              <button type="button" className="btn" onClick={() => setConfirmOpen(false)}>
                取消
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={starting}
                onClick={() => {
                  setConfirmOpen(false);
                  void start();
                }}
              >
                确认重新开始
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
