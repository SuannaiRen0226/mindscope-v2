// MindScope V2.0 — deterministic result page (Stage 3 + Stage 4).
// Renders ONLY the frozen score from AssessmentResult.scoresJson.
// Charts are per-unit (see charts.tsx): Likert means 1–5, ratios 0–1,
// MBTI percents 0–100 — never mixed on one axis. MBTI preference (×)
// is taken from the frozen score everywhere, never re-judged here.
// Stage 4: the export entry offers a real HTML download and the print
// view (server-side PDF export was removed 2026-12-05); the AI
// interpretation section below is loaded async from
// POST /api/results/[id]/ai-report and is always labelled READY
// (model) or FALLBACK (local rule report) — it never changes a score.
"use client";

import { useEffect, useState } from "react";
import { LikertMeanChart, MbtiChart, RatioChart, type LabeledValue, type MbtiRow } from "@/components/charts";

type AnyRecord = Record<string, unknown>;
const arr = (v: unknown): AnyRecord[] => (Array.isArray(v) ? (v as AnyRecord[]) : []);
const num = (v: unknown): number | null => (typeof v === "number" ? v : null);
const str = (v: unknown): string => (typeof v === "string" ? v : "");

interface ReviewItem {
  code: string;
  dimension: string;
  dimensionName: string;
  stem: string;
  likertText: string | null;
  responseType: string;
  options: { key: string; text: string; pts: number | null }[];
  selected: string | number | null;
  correctKey: string | null;
  isCorrect: boolean | null;
  explanation: string;
  source: string;
  reverseScored: boolean;
}

interface ResultData {
  result: {
    id: string;
    sessionId: string;
    testSlug: string;
    testName: string;
    formCode: string;
    version: string;
    headline: string;
    durationSec: number;
    createdAt: string;
    scoringContract: string;
    score: AnyRecord;
  };
  review: ReviewItem[];
}

function fmtDur(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m} 分 ${s} 秒` : `${s} 秒`;
}

function Notes({ notes }: { notes: string[] }) {
  if (notes.length === 0) return null;
  return (
    <section className="card-muted" style={{ padding: 14, marginTop: 16 }} aria-label="计分说明">
      <h2 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 6px" }}>计分说明</h2>
      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.8 }}>
        {notes.map((n, i) => (
          <li key={i}>{n}</li>
        ))}
      </ul>
    </section>
  );
}

function DimTable({ rows, columns }: { rows: AnyRecord[]; columns: { key: string; label: string; render: (r: AnyRecord) => React.ReactNode }[] }) {
  return (
    <div style={{ overflowX: "auto", marginTop: 12 }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
            {columns.map((c) => (
              <th key={c.key} style={{ padding: "6px 8px" }}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ borderBottom: "1px solid var(--line)" }}>
              {columns.map((c) => (
                <td key={c.key} style={{ padding: "6px 8px" }}>{c.render(r)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface AiReportData {
  status: "READY" | "FALLBACK";
  providerModel: string | null;
  promptVersion: string;
  content: Record<string, unknown> | null;
  fallbackReason: string | null;
}

export default function ResultClient({ resultId }: { resultId: string }) {
  const [data, setData] = useState<ResultData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [ai, setAi] = useState<AiReportData | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [ageBand, setAgeBand] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/results/${resultId}`)
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) throw new Error(d.error ?? "加载结果失败");
        setData(d as ResultData);
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
    // AI interpretation loads asynchronously after the frozen score;
    // a failure here never blocks the result page itself.
    fetch(`/api/results/${resultId}/ai-report`, { method: "POST" })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) throw new Error(d.error ?? "AI 解读加载失败");
        setAi(d as AiReportData);
      })
      .catch((e) => setAiError(e instanceof Error ? e.message : String(e)));
    fetch("/api/account/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.ageBand === "string") setAgeBand(d.ageBand);
      })
      .catch(() => undefined);
  }, [resultId]);

  if (error) {
    return (
      <div className="card" style={{ padding: 20 }} role="alert">
        <h1 style={{ fontSize: 18, fontWeight: 700 }}>无法加载结果</h1>
        <p>{error}</p>
      </div>
    );
  }
  if (!data) return <p className="muted" role="status">正在加载结果…</p>;

  const { result, review } = data;
  const score = result.score;
  const slug = result.testSlug;
  const notes = arr(score.notes).map((n) => String(n));
  const answered = num(score.answered) ?? 0;
  const total = num(score.total) ?? review.length;

  return (
    <div className="fade-in">
      <header className="card" style={{ padding: 20 }}>
        <p className="muted" style={{ fontSize: 13, margin: 0 }}>
          {result.testName} · {result.formCode} · 版本 {result.version}
        </p>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: "8px 0 4px" }}>{result.headline}</h1>
        <p className="muted" style={{ fontSize: 13.5, margin: 0, lineHeight: 1.7 }}>
          已答 {answered} / {total} 题 · 用时 {fmtDur(result.durationSec)} · 完成于{" "}
          {new Date(result.createdAt).toLocaleString("zh-CN")} · 计分契约 {result.scoringContract}
        </p>
        <div className="no-print" style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
          <button type="button" className="btn" onClick={() => setExportOpen(true)}>
            导出报告（HTML）
          </button>
          <button type="button" className="btn" onClick={() => window.print()}>
            打印本页
          </button>
        </div>
      </header>

      {exportOpen && (
        <div className="modal-backdrop" onClick={() => setExportOpen(false)}>
          <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="export-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="export-title" style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>
              导出报告
            </h2>
            <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0 }}>
              以下导出均基于本次已冻结的确定性计分结果生成，与本页内容一致。
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
              <a className="btn btn-primary" href={`/api/results/${resultId}/html`} download>
                下载 HTML 报告
              </a>
              <a className="btn" href={`/reports/${resultId}/print`} target="_blank" rel="noreferrer">
                打开打印版
              </a>
              <button type="button" className="btn" onClick={() => setExportOpen(false)}>
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {ageBand === "AGE_14_17" && ["bigfive", "hexaco", "mbti"].includes(slug) && (
        <section className="card-muted" style={{ padding: 14, marginTop: 16 }} role="note">
          <p style={{ fontSize: 13.5, lineHeight: 1.8, margin: 0 }}>
            青少年审慎解读提示：本测评主要基于成人样本开发，14–17 岁作答者的结果请审慎解读，不要与成人常模直接比较。
          </p>
        </section>
      )}

      <div style={{ marginTop: 16 }}>
        {slug === "cognitive" && <CognitiveSection score={score} />}
        {slug === "bigfive" && <LikertSection score={score} extraNote={str(score.translationNote)} />}
        {slug === "mbti" && <MbtiSection score={score} />}
        {slug === "eq" && <EqSection score={score} />}
        {slug === "self" && <SelfSection score={score} />}
        {slug === "hexaco" && <LikertSection score={score} />}
        {slug === "riasec" && <RiasecSection score={score} />}
        {slug === "values" && <ValuesSection score={score} />}
        {slug === "critical" && <CriticalSection score={score} />}
        {slug === "learning" && <LearningSection score={score} />}
        {(slug === "phq9" || slug === "gad7" || slug === "pss") && (
          <ScreeningSection score={score} slug={slug} review={review} />
        )}
      </div>

      <AiSection ai={ai} aiError={aiError} />

      <Notes notes={notes} />

      <section aria-labelledby="review-title" style={{ marginTop: 24 }}>
        <h2 id="review-title" style={{ fontSize: 18, fontWeight: 700 }}>
          逐题解析（{review.length} 题）
        </h2>
        <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
          {review.map((item, i) => (
            <details key={item.code} className="card" style={{ padding: "12px 16px" }}>
              <summary style={{ cursor: "pointer", fontSize: 14.5, lineHeight: 1.6 }}>
                <strong>第 {i + 1} 题</strong> · {item.dimensionName} ·{" "}
                {item.isCorrect === null ? (
                  <span className="muted">你的作答：{selectedText(item)}</span>
                ) : item.isCorrect ? (
                  <span style={{ color: "var(--good)" }}>答对了</span>
                ) : (
                  <span style={{ color: "var(--bad)" }}>答错了</span>
                )}
              </summary>
              <div style={{ fontSize: 14, lineHeight: 1.8, marginTop: 8 }}>
                <p style={{ margin: "4px 0" }}>{item.responseType === "likert_5" ? (item.likertText ?? item.stem) : item.stem}</p>
                {item.options.length > 0 && (
                  <ul style={{ margin: "4px 0", paddingLeft: 18 }}>
                    {item.options.map((o) => (
                      <li key={o.key}>
                        {o.text}
                        {item.selected === o.key ? " ← 你的选择" : ""}
                        {item.correctKey === o.key ? " ← 参考答案" : ""}
                      </li>
                    ))}
                  </ul>
                )}
                {item.responseType === "likert_5" && (
                  <p style={{ margin: "4px 0" }}>
                    你的作答：{item.selected ?? "未作答"}
                    {item.reverseScored ? "（反向题，计分时已翻转）" : ""}
                  </p>
                )}
                <p className="muted" style={{ margin: "8px 0 0", fontSize: 13.5 }}>
                  解析：{item.explanation}
                </p>
                <p className="muted" style={{ margin: "4px 0 0", fontSize: 12.5 }}>
                  来源：{item.source}
                </p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

function selectedText(item: ReviewItem): string {
  if (item.selected === null || item.selected === undefined) return "未作答";
  if (item.responseType === "likert_5") return `选择了 ${item.selected} 分`;
  const opt = item.options.find((o) => o.key === item.selected);
  return opt ? `选择了「${opt.text}」` : `选择了 ${String(item.selected)}`;
}

// ---------------------------------------------------------------------------
// Per-test sections (each chart owns one unit/scale)
// ---------------------------------------------------------------------------

function CognitiveSection({ score }: { score: AnyRecord }) {
  const byDim = arr(score.byDimension);
  const byDiff = score.byDifficulty as AnyRecord | undefined;
  const mem = score.memory as AnyRecord | undefined;
  const acc = num(score.accuracy);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="card" style={{ padding: 16 }}>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8 }}>
          答对 <strong style={{ fontSize: 22 }}>{num(score.correct) ?? 0}</strong> / {num(score.total) ?? 0} 题
          {acc !== null ? `，正确率 ${(acc * 100).toFixed(0)}%` : ""}
        </p>
        <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7, margin: "8px 0 0" }}>
          本测评不换算 IQ，不提供百分位。{str(score.comparabilityNote)}
        </p>
      </section>
      <section className="card" style={{ padding: 16 }}>
        <RatioChart
          title="各维度正确率"
          data={byDim.map((d): LabeledValue => ({ name: str(d.name), value: num(d.accuracy) }))}
        />
        <DimTable
          rows={byDim}
          columns={[
            { key: "name", label: "维度", render: (r) => str(r.name) },
            { key: "c", label: "答对", render: (r) => `${num(r.correct) ?? 0} / ${num(r.total) ?? 0}` },
            { key: "a", label: "正确率", render: (r) => (num(r.accuracy) === null ? "—" : `${Math.round((num(r.accuracy) as number) * 100)}%`) },
          ]}
        />
      </section>
      {byDiff && (
        <section className="card" style={{ padding: 16 }}>
          <RatioChart
            title="按难度正确率"
            data={Object.entries(byDiff).map(([k, v]): LabeledValue => ({
              name: k === "basic" ? "基础" : k === "medium" ? "中等" : k === "hard" ? "较难" : k,
              value: num((v as AnyRecord).accuracy),
            }))}
          />
        </section>
      )}
      {mem && (
        <section className="card" style={{ padding: 16 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 8px" }}>工作记忆（两组分开报告）</h2>
          <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0 }}>
            短时保持：{num((mem.retention as AnyRecord)?.correct) ?? 0} / {num((mem.retention as AnyRecord)?.total) ?? 0} 题；
            工作记忆操作：{num((mem.operation as AnyRecord)?.correct) ?? 0} / {num((mem.operation as AnyRecord)?.total) ?? 0} 题。
          </p>
        </section>
      )}
    </div>
  );
}

function LikertSection({ score, extraNote }: { score: AnyRecord; extraNote?: string }) {
  const dims = arr(score.dimensions);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="card" style={{ padding: 16 }}>
        <LikertMeanChart
          title="各维度均分"
          data={dims.map((d): LabeledValue => ({ name: str(d.name), value: num(d.mean) }))}
        />
        <DimTable
          rows={dims}
          columns={[
            { key: "name", label: "维度", render: (r) => str(r.name) },
            { key: "raw", label: "原始总分", render: (r) => (num(r.raw) === null ? "未答全，不计" : `${num(r.raw)}（${num(r.rawMin)}–${num(r.rawMax)}）`) },
            { key: "mean", label: "均分（1–5）", render: (r) => (num(r.mean) === null ? "—" : (num(r.mean) as number).toFixed(2)) },
            { key: "rank", label: "量表内排名", render: (r) => (num(r.rankWithinScale) === null ? "—" : `第 ${num(r.rankWithinScale)} 名`) },
            { key: "dev", label: "偏离总均分", render: (r) => (num(r.deviationFromGrandMean) === null ? "—" : (num(r.deviationFromGrandMean) as number) >= 0 ? `+${(num(r.deviationFromGrandMean) as number).toFixed(2)}` : (num(r.deviationFromGrandMean) as number).toFixed(2)) },
          ]}
        />
        {extraNote ? <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7, margin: "10px 0 0" }}>{extraNote}</p> : null}
      </section>
    </div>
  );
}

function MbtiSection({ score }: { score: AnyRecord }) {
  const dims = arr(score.dimensions);
  const rows: MbtiRow[] = dims.map((d) => ({
    key: str(d.key),
    name: str(d.name),
    poleA: str(d.poleA),
    poleB: str(d.poleB),
    poleAPct: num(d.poleAPct),
    preference: str(d.preference),
    noPreference: d.noPreference === true,
  }));
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="card" style={{ padding: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 4px" }}>类型倾向</h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }} role="group" aria-label="类型代码">
          {rows.map((r) => (
            <div
              key={r.key}
              className="card-muted"
              style={{ padding: "12px 16px", textAlign: "center", minWidth: 84 }}
              aria-label={`${r.name}：${r.noPreference ? "无明显偏好" : `偏好 ${r.preference}`}`}
            >
              <div style={{ fontSize: 26, fontWeight: 800, color: r.noPreference ? "var(--ink-2)" : "var(--navy)" }}>
                {r.preference}
              </div>
              <div className="muted" style={{ fontSize: 12 }}>{r.name}</div>
              <div style={{ fontSize: 12 }}>{r.poleAPct === null ? "未作答" : `${Math.round(r.poleAPct * 100)}% : ${100 - Math.round(r.poleAPct * 100)}%`}</div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 14, margin: "12px 0 0" }}>
          类型代码：<strong style={{ fontSize: 18 }}>{str(score.typeCode)}</strong>
          （× 表示该维度在 45%–55% 区间内，无明显偏好）
        </p>
        <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7 }}>
          本模块为非官方探索，与 MBTI® 官方量表无关；图表、字母卡与综述均以同一类型代码为准。
        </p>
      </section>
      <section className="card" style={{ padding: 16 }}>
        <MbtiChart rows={rows} />
      </section>
    </div>
  );
}

function EqSection({ score }: { score: AnyRecord }) {
  const scenario = (score.scenario as AnyRecord | undefined) ?? {};
  const branches = arr(scenario.branches);
  const selfReport = arr(score.selfReport);
  const empathy = (score.empathy as AnyRecord | undefined) ?? {};
  const empathyRows = [empathy.perspective, empathy.resonance].filter(Boolean) as AnyRecord[];
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="card" style={{ padding: 16 }}>
        <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0 }}>
          情境任务、自我报告、共情三部分独立计分，<strong>不合成总分</strong>；
          不由各部分的分差推断高估或低估。
        </p>
      </section>
      <section className="card" style={{ padding: 16 }}>
        <RatioChart
          title="情境任务：四分支得分占比"
          data={branches.map((b): LabeledValue => ({ name: str(b.name), value: num(b.ratio) }))}
        />
        <DimTable
          rows={branches}
          columns={[
            { key: "name", label: "分支", render: (r) => str(r.name) },
            { key: "pts", label: "得分", render: (r) => `${num(r.pts) ?? 0} / ${num(r.max) ?? 0}` },
            { key: "ratio", label: "占比", render: (r) => (num(r.ratio) === null ? "—" : `${Math.round((num(r.ratio) as number) * 100)}%`) },
          ]}
        />
      </section>
      <section className="card" style={{ padding: 16 }}>
        <LikertMeanChart
          title="自我报告均分"
          data={selfReport.map((d): LabeledValue => ({ name: str(d.name), value: num(d.mean) }))}
        />
      </section>
      <section className="card" style={{ padding: 16 }}>
        <LikertMeanChart
          title="共情均分（观点采择 vs 情绪共鸣，各自独立刻度）"
          data={empathyRows.map((d): LabeledValue => ({ name: str(d.name), value: num(d.mean) }))}
        />
      </section>
    </div>
  );
}

function ScreeningSection({ score, slug, review }: { score: AnyRecord; slug: string; review: ReviewItem[] }) {
  const pts = num(score.pointsTotal) ?? 0;
  const max = num(score.pointsMax) ?? 0;
  const band = str(score.band);
  const cutoffs = slug === "phq9" ? "5 / 10 / 15 / 20" : slug === "gad7" ? "5 / 10 / 15" : null;
  // PHQ-9 item 9 (self-harm thoughts): if answered above "完全不会",
  // show a direct support note. The review carries the selected option
  // and its pts; this never changes the frozen score.
  const selfHarmItem = review.find((r) => r.code === "PHQ9-009");
  const selfHarmPts =
    selfHarmItem?.options.find((o) => o.key === selfHarmItem.selected)?.pts ?? 0;
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="card" style={{ padding: 16 }}>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8 }}>
          总分 <strong style={{ fontSize: 22 }}>{pts}</strong> / {max} 分
          {band ? (
            <>
              {" · "}
              <strong>提示范围：{band}</strong>
            </>
          ) : null}
        </p>
        <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7, margin: "8px 0 0" }}>
          {cutoffs
            ? `提示范围采用原量表文献的常用分界（${cutoffs}）。分数达到提示范围，只说明这段时间值得进一步关注，不能确诊，也不能排除。`
            : "本量表没有公认的分界值，只报告总分与逐题作答，不划分轻重等级。"}
          筛查不是诊断。
        </p>
      </section>
      <section className="card-muted" style={{ padding: 14 }} role="note" aria-label="求助提示">
        <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0 }}>
          {selfHarmPts > 0
            ? "你在第 9 题表示有过伤害自己的念头。如果你现在有这样的想法，请马上告诉身边信任的成年人，或拨打全国心理援助热线 12356（24 小时）。你不是一个人在面对这些。"
            : "如果你最近感觉不太好，可以先和信任的人聊聊，也可以拨打全国心理援助热线 12356。分数只反映过去一段时间的自我报告，不代表你这个人怎么样。"}
        </p>
      </section>
    </div>
  );
}

function SelfSection({ score }: { score: AnyRecord }) {
  const themes = arr(score.themes);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="card" style={{ padding: 16 }}>
        <LikertMeanChart
          title="四大主题均分"
          data={themes.map((t): LabeledValue => ({ name: str(t.name), value: num(t.mean) }))}
        />
        <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7 }}>
          不换算 0–100 心理指数，不作临床推断。
        </p>
      </section>
      {themes.map((t) => (
        <section key={str(t.key)} className="card" style={{ padding: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 6px" }}>
            {str(t.name)}（均分 {num(t.mean) === null ? "—" : (num(t.mean) as number).toFixed(2)}）
          </h3>
          <DimTable
            rows={arr(t.subConstructs)}
            columns={[
              { key: "key", label: "子构念", render: (r) => str(r.key) },
              { key: "n", label: "已答", render: (r) => `${num(r.answered) ?? 0} / ${num(r.items) ?? 0}` },
              {
                key: "mean",
                label: "均分",
                render: (r) =>
                  num(r.mean) === null
                    ? `仅展示原始作答：${(arr(r.rawValues) as unknown[]).join("、") || "无"}（不足 2 题，不计算均分）`
                    : (num(r.mean) as number).toFixed(2),
              },
            ]}
          />
        </section>
      ))}
    </div>
  );
}

function RiasecSection({ score }: { score: AnyRecord }) {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="card" style={{ padding: 16 }}>
        <p style={{ fontSize: 15, margin: 0 }}>
          兴趣组合代码：<strong style={{ fontSize: 20 }}>{str(score.top3Code) || "—"}</strong>
        </p>
        <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7, margin: "8px 0 0" }}>
          {str(score.interestNote)}
        </p>
      </section>
      <section className="card" style={{ padding: 16 }}>
        <LikertMeanChart
          title="六维兴趣均分"
          data={arr(score.dimensions).map((d): LabeledValue => ({ name: str(d.name), value: num(d.mean) }))}
        />
      </section>
    </div>
  );
}

function ValuesSection({ score }: { score: AnyRecord }) {
  const ranking = arr(score.ranking) as unknown as string[];
  const dims = arr(score.dimensions);
  const nameByKey = new Map(dims.map((d) => [str(d.key), str(d.name)]));
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="card" style={{ padding: 16 }}>
        <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0 }}>
          相对排序：{ranking.map((k) => nameByKey.get(k) ?? k).join(" ＞ ") || "—"}
        </p>
        <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7, margin: "8px 0 0" }}>
          价值观没有正确与高级之分，排序不作优劣评价。
        </p>
      </section>
      <section className="card" style={{ padding: 16 }}>
        <LikertMeanChart
          title="七取向均分"
          data={dims.map((d): LabeledValue => ({ name: str(d.name), value: num(d.mean) }))}
        />
      </section>
    </div>
  );
}

function CriticalSection({ score }: { score: AnyRecord }) {
  const byDim = arr(score.byDimension);
  const acc = num(score.accuracy);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="card" style={{ padding: 16 }}>
        <p style={{ margin: 0, fontSize: 15 }}>
          答对 <strong style={{ fontSize: 22 }}>{num(score.correct) ?? 0}</strong> / {num(score.total) ?? 0} 题
          {acc !== null ? `，正确率 ${(acc * 100).toFixed(0)}%` : ""}
        </p>
        <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7, margin: "8px 0 0" }}>
          每子维度仅 3 题，单个子维度的对错带有偶然性，请结合逐题解析看具体的推理环节；不换算标准化分数，不提供人群排名。
        </p>
      </section>
      <section className="card" style={{ padding: 16 }}>
        <RatioChart
          title="各子维度正确率"
          data={byDim.map((d): LabeledValue => ({ name: str(d.name), value: num(d.accuracy) }))}
        />
      </section>
    </div>
  );
}

function LearningSection({ score }: { score: AnyRecord }) {
  const task = (score.task as AnyRecord | undefined) ?? {};
  const taskDims = arr(task.byDimension);
  const selfReport = arr(score.selfReport);
  const taskAcc = num(task.accuracy);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <section className="card" style={{ padding: 16 }}>
        <p style={{ fontSize: 14, lineHeight: 1.8, margin: 0 }}>
          情境任务与自我报告严格分开呈现，<strong>不合总分</strong>；自我评价不直接视为实际学习能力；不生成学习风格类型。
        </p>
      </section>
      <section className="card" style={{ padding: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 8px" }}>
          情境任务：答对 {num(task.correct) ?? 0} / {num(task.total) ?? 0} 题
          {taskAcc !== null ? `（正确率 ${(taskAcc * 100).toFixed(0)}%）` : ""}
        </h2>
        <RatioChart
          title="情境任务各子维度正确率"
          data={taskDims.map((d): LabeledValue => ({ name: str(d.name), value: num(d.accuracy) }))}
        />
      </section>
      <section className="card" style={{ padding: 16 }}>
        <LikertMeanChart
          title="自我报告均分"
          data={selfReport.map((d): LabeledValue => ({ name: str(d.name), value: num(d.mean) }))}
        />
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// AI interpretation section (Stage 4). The content is loaded async from
// POST /api/results/[id]/ai-report and is always labelled READY (model)
// or FALLBACK (local rule report). It never changes the frozen score.
// ---------------------------------------------------------------------------

function AiSection({ ai, aiError }: { ai: AiReportData | null; aiError: string | null }) {
  if (aiError) {
    return (
      <section className="card-muted" style={{ padding: 16, marginTop: 16 }} aria-label="深度解读">
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 6px" }}>深度解读</h2>
        <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
          解读暂时无法加载（{aiError}）。确定性计分结果不受影响，可稍后刷新重试。
        </p>
      </section>
    );
  }
  if (!ai || !ai.content) {
    return (
      <section className="card-muted" style={{ padding: 16, marginTop: 16 }} aria-label="深度解读">
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 6px" }}>深度解读</h2>
        <p className="muted" style={{ fontSize: 13.5, margin: 0 }} role="status">
          正在生成解读…
        </p>
      </section>
    );
  }
  const c = ai.content as Record<string, unknown>;
  const dims = Array.isArray(c.dimensions) ? (c.dimensions as Record<string, unknown>[]) : [];
  const list = (v: unknown): string[] =>
    Array.isArray(v) ? (v as unknown[]).map((x) => String(x)) : [];
  const scenarios = Array.isArray(c.realWorldScenarios)
    ? (c.realWorldScenarios as Record<string, unknown>[])
    : [];
  return (
    <section className="card" style={{ padding: 16, marginTop: 16 }} aria-label="深度解读">
      <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 4px" }}>
        深度解读{" "}
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            padding: "2px 8px",
            borderRadius: 999,
            background: ai.status === "READY" ? "var(--tint)" : "#fff7e6",
            color: "var(--navy)",
          }}
        >
          {ai.status === "READY"
            ? `AI 解读（${ai.providerModel ?? "模型"}）`
            : "规则解读（AI 服务不可用时由本地规则生成）"}
        </span>
      </h2>
      {ai.status === "FALLBACK" && ai.fallbackReason && (
        <p className="muted" style={{ fontSize: 13, margin: "4px 0 0" }}>
          降级原因：{ai.fallbackReason}
        </p>
      )}
      <p style={{ fontSize: 14, lineHeight: 1.8 }}>{str(c.overview)}</p>
      {dims.map((d, i) => (
        <div key={i} style={{ marginTop: 10 }}>
          <h3 style={{ fontSize: 14.5, fontWeight: 700, margin: "0 0 4px" }}>{str(d.name)}</h3>
          <p style={{ fontSize: 14, lineHeight: 1.8, margin: "2px 0" }}>代表什么：{str(d.represents)}</p>
          <p style={{ fontSize: 14, lineHeight: 1.8, margin: "2px 0" }}>不代表什么：{str(d.doesNotRepresent)}</p>
        </div>
      ))}
      {list(c.interactions).length > 0 && (
        <div style={{ marginTop: 12 }}>
          <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>维度之间的联系</h3>
          {list(c.interactions).map((x, i) => (
            <p key={i} style={{ fontSize: 14, lineHeight: 1.8, margin: "4px 0" }}>· {x}</p>
          ))}
        </div>
      )}
      <div style={{ marginTop: 12 }}>
        <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>优势</h3>
        {list(c.strengths).map((x, i) => (
          <p key={i} style={{ fontSize: 14, lineHeight: 1.8, margin: "4px 0" }}>· {x}</p>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>值得进一步观察</h3>
        {list(c.watchOuts).map((x, i) => (
          <p key={i} style={{ fontSize: 14, lineHeight: 1.8, margin: "4px 0" }}>· {x}</p>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>现实场景</h3>
        {scenarios.map((s, i) => (
          <p key={i} style={{ fontSize: 14, lineHeight: 1.8, margin: "4px 0" }}>
            <strong>{str(s.area)}：</strong>
            {str(s.text)}
          </p>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>发展建议</h3>
        {list(c.suggestions).map((x, i) => (
          <p key={i} style={{ fontSize: 14, lineHeight: 1.8, margin: "4px 0" }}>· {x}</p>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>科学局限</h3>
        <p style={{ fontSize: 14, lineHeight: 1.8 }}>{str(c.scientificLimits)}</p>
      </div>
    </section>
  );
}
