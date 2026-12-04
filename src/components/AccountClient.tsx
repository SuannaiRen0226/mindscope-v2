// MindScope V2.0 — personal centre client (Stage 4).
// History, longitudinal raw-score comparison, consent toggles, age
// band, single-result delete, account hard delete. All data comes
// from the frozen results; comparison shows RAW values side by side
// and always states that no significance test was performed.
"use client";

import { useEffect, useState } from "react";
import { logoutUser } from "@/lib/auth-actions";

const AGE_BANDS = [
  { value: "UNDER_14", label: "14 岁以下" },
  { value: "AGE_14_17", label: "14–17 岁" },
  { value: "AGE_18_24", label: "18–24 岁" },
  { value: "AGE_25_PLUS", label: "25 岁以上" },
  { value: "NOT_PROVIDED", label: "不提供" },
];

interface Row {
  name: string;
  unit: string;
  value: number | null;
  text: string | null;
}
interface HistoryItem {
  id: string;
  testSlug: string;
  testName: string;
  version: string;
  formCode: string;
  headline: string;
  durationSec: number | null;
  createdAt: string;
  rows: Row[];
}
interface ComparePair {
  id: string;
  version: string;
  formCode: string;
  headline: string;
  createdAt: string;
  rows: Row[];
}

export default function AccountClient({
  loggedIn,
  email: _email,
  initialAgeBand,
  initialConsents,
}: {
  loggedIn: boolean;
  email: string | null;
  initialAgeBand: string;
  initialConsents: Record<string, boolean>;
}) {
  const [ageBand, setAgeBand] = useState(initialAgeBand);
  const [consents, setConsents] = useState(initialConsents);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [compareSlug, setCompareSlug] = useState("");
  const [compare, setCompare] = useState<{ pair: ComparePair[]; note: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!loggedIn) return;
    fetch("/api/account/results")
      .then((r) => r.json())
      .then((d) => setHistory(d.results as HistoryItem[]))
      .catch((e) => setHistoryError(e instanceof Error ? e.message : String(e)));
  }, [loggedIn]);

  async function setConsent(type: string, granted: boolean) {
    const res = await fetch("/api/account/consents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, granted }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setNotice(d.error ?? "保存同意选项失败。");
      return;
    }
    setConsents((c) => ({ ...c, [type]: granted }));
    setNotice("同意选项已保存。");
  }

  async function changeAgeBand(value: string) {
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ageBand: value }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setNotice(d.error ?? "保存年龄段失败。");
      return;
    }
    setAgeBand(value);
    setNotice("年龄段已保存。");
  }

  async function loadCompare(slug: string) {
    setCompareSlug(slug);
    if (!slug) {
      setCompare(null);
      return;
    }
    const res = await fetch(`/api/account/compare?slug=${encodeURIComponent(slug)}`);
    const d = await res.json();
    setCompare(d as { pair: ComparePair[]; note: string });
  }

  async function deleteResult(id: string) {
    if (!window.confirm("确定删除这条报告吗？删除后无法恢复。")) return;
    const res = await fetch(`/api/results/${id}`, { method: "DELETE" });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setNotice(d.error ?? "删除失败。");
      return;
    }
    setHistory((h) => h.filter((x) => x.id !== id));
    setNotice("该报告已删除。");
  }

  async function deleteAccount() {
    if (
      !window.confirm(
        "确定彻底注销账号吗？这将硬删除你的账号、全部作答与报告，无法恢复。脱敏研究统计（不含任何个人信息）不受影响。",
      )
    )
      return;
    setDeleting(true);
    const res = await fetch("/api/account", { method: "DELETE" });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setNotice(d.error ?? "注销失败。");
      setDeleting(false);
      return;
    }
    window.location.href = "/";
  }

  const researchBlocked = ageBand === "UNDER_14";

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {notice && (
        <p role="status" className="card-muted" style={{ padding: 10, margin: 0, fontSize: 13.5 }}>
          {notice}
        </p>
      )}

      <section className="card" style={{ padding: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 8px" }}>年龄段（自愿提供）</h2>
        <p className="muted" style={{ fontSize: 13, lineHeight: 1.7, margin: "0 0 10px" }}>
          年龄段仅用于青少年保护与研究统计；我们不收集出生日期。未满 14 岁用户需监护人知情同意，且默认不参与脱敏研究数据收集。
        </p>
        <select className="input" value={ageBand} onChange={(e) => changeAgeBand(e.target.value)} aria-label="年龄段">
          {AGE_BANDS.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>
      </section>

      <section className="card" style={{ padding: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 8px" }}>数据使用同意</h2>
        <label style={{ display: "flex", gap: 8, fontSize: 14, lineHeight: 1.7 }}>
          <input
            type="checkbox"
            checked={consents.PERSONAL_STORAGE ?? false}
            onChange={(e) => setConsent("PERSONAL_STORAGE", e.target.checked)}
          />
          <span>
            <strong>个人保存</strong>：将我的测评结果保存在账号历史中（默认关闭；关闭后结果仍可通过结果页链接查看，但不进入账号历史）。
          </span>
        </label>
        <label style={{ display: "flex", gap: 8, fontSize: 14, lineHeight: 1.7, marginTop: 10 }}>
          <input
            type="checkbox"
            checked={consents.DEIDENTIFIED_RESEARCH ?? false}
            disabled={researchBlocked}
            onChange={(e) => setConsent("DEIDENTIFIED_RESEARCH", e.target.checked)}
          />
          <span>
            <strong>脱敏研究贡献</strong>
            ：将我的作答以完全脱敏形式（不含用户、会话与 IP 信息）用于平台研究统计（默认关闭，需主动勾选）。
            {researchBlocked && " 未满 14 岁用户无法开启此项。"}
          </span>
        </label>
      </section>

      {loggedIn && (
        <>
          <section className="card" style={{ padding: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 8px" }}>历史报告</h2>
            {historyError && <p style={{ color: "var(--bad)", fontSize: 13.5 }}>{historyError}</p>}
            {history.length === 0 && <p className="muted" style={{ fontSize: 13.5 }}>暂无历史报告。</p>}
            {history.map((h) => (
              <div
                key={h.id}
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderTop: "1px solid var(--border)",
                  padding: "10px 0",
                }}
              >
                <div>
                  <a href={`/results/${h.id}`} style={{ fontWeight: 700, fontSize: 14 }}>
                    {h.testName}
                  </a>
                  <p className="muted" style={{ fontSize: 12.5, margin: "2px 0 0" }}>
                    {new Date(h.createdAt).toLocaleString("zh-CN")} · {h.formCode} · {h.version}
                    {h.headline ? ` · ${h.headline}` : ""}
                  </p>
                </div>
                <button type="button" className="btn" onClick={() => deleteResult(h.id)}>
                  删除
                </button>
              </div>
            ))}
          </section>

          <section className="card" style={{ padding: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 8px" }}>纵向对比</h2>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.7, margin: "0 0 10px" }}>
              选择一类测评，查看最近两次记录的原始分并排对比。注意：<strong>未作显著性检验</strong>，分数变化可能来自测量误差、作答状态或环境变化，不代表真实能力或人格发生了变化。
            </p>
            <select
              className="input"
              value={compareSlug}
              onChange={(e) => loadCompare(e.target.value)}
              aria-label="选择测评"
            >
              <option value="">— 选择测评 —</option>
              {[...new Map(history.map((h) => [h.testSlug, h.testName])).entries()].map(([slug, name]) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </select>
            {compare && compare.pair.length === 2 && (
              <div style={{ marginTop: 12, overflowX: "auto" }}>
                <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 13.5 }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", padding: "6px 8px", borderBottom: "1px solid var(--border)" }}>维度</th>
                      {compare.pair.map((p) => (
                        <th key={p.id} style={{ textAlign: "right", padding: "6px 8px", borderBottom: "1px solid var(--border)" }}>
                          {new Date(p.createdAt).toLocaleDateString("zh-CN")}
                          <br />
                          <span className="muted" style={{ fontWeight: 400 }}>
                            {p.formCode} · {p.version}
                          </span>
                        </th>
                      ))}
                      <th style={{ textAlign: "right", padding: "6px 8px", borderBottom: "1px solid var(--border)" }}>差值</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compare.pair[0].rows.map((row, i) => {
                      const a = compare.pair[0].rows[i];
                      const b = compare.pair[1].rows[i];
                      const diff =
                        a && b && a.value !== null && b.value !== null ? a.value - b.value : null;
                      return (
                        <tr key={row.name}>
                          <td style={{ padding: "6px 8px", borderBottom: "1px solid var(--border)" }}>
                            {row.name}
                            {row.text ? `（${row.text}）` : ""}
                          </td>
                          <td style={{ textAlign: "right", padding: "6px 8px", borderBottom: "1px solid var(--border)" }}>
                            {a?.value !== null && a?.value !== undefined ? a.value.toFixed(2) : "—"}
                          </td>
                          <td style={{ textAlign: "right", padding: "6px 8px", borderBottom: "1px solid var(--border)" }}>
                            {b?.value !== null && b?.value !== undefined ? b.value.toFixed(2) : "—"}
                          </td>
                          <td style={{ textAlign: "right", padding: "6px 8px", borderBottom: "1px solid var(--border)" }}>
                            {diff !== null ? (diff > 0 ? `+${diff.toFixed(2)}` : diff.toFixed(2)) : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="muted" style={{ fontSize: 12.5, lineHeight: 1.7, marginTop: 8 }}>
                  {compare.note}
                </p>
              </div>
            )}
            {compare && compare.pair.length < 2 && (
              <p className="muted" style={{ fontSize: 13.5, marginTop: 10 }}>
                该测评暂无两次记录，无法对比。
              </p>
            )}
          </section>

          <section className="card" style={{ padding: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 8px" }}>账号管理</h2>
            <p style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: 0 }}>
              <button type="button" className="btn" onClick={() => logoutUser()}>
                退出登录
              </button>
              <button
                type="button"
                className="btn"
                style={{ color: "var(--bad)", borderColor: "var(--bad)" }}
                onClick={deleteAccount}
                disabled={deleting}
              >
                {deleting ? "正在注销…" : "彻底注销账号并删除全部数据"}
              </button>
            </p>
          </section>
        </>
      )}
    </div>
  );
}
