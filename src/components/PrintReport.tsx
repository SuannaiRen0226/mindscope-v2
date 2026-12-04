// MindScope V2.0 — printable report (Stage 4).
// Server-rendered, no JavaScript dependency: dimension bars are plain
// HTML/CSS. Used by both /reports/[id]/print and /api/results/[id]/html.
// Server-side PDF export was removed 2026-12-05; to save the report,
// use the browser print function. Font: Noto Sans CJK SC served locally
// from /public/fonts (see the @font-face in PRINT_CSS), so the print
// view renders Chinese correctly. Never mixed units: each chart owns
// one scale.
import { normalizeScore, type NormalizedRow } from "@/lib/ai/normalize";
import type { ResultView } from "@/lib/result-view";

export const PRINT_CSS = `
@font-face { font-family: "Noto Sans CJK SC"; src: url("/fonts/NotoSansCJK-Regular.ttc") format("truetype-collection"); font-weight: 400; }
@font-face { font-family: "Noto Sans CJK SC"; src: url("/fonts/NotoSansCJK-Bold.ttc") format("truetype-collection"); font-weight: 700; }
* { box-sizing: border-box; }
body { font-family: "Noto Sans CJK SC", system-ui, sans-serif; color: #16233a; margin: 0; padding: 24px; font-size: 13.5px; line-height: 1.75; }
h1 { font-size: 22px; margin: 4px 0 8px; }
h2 { font-size: 16px; margin: 22px 0 8px; border-bottom: 2px solid #1e40af; padding-bottom: 4px; }
h3 { font-size: 14px; margin: 14px 0 6px; }
.muted { color: #5b6b82; font-size: 12.5px; }
section { break-inside: avoid-page; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th, td { text-align: left; padding: 5px 8px; border-bottom: 1px solid #dbe2ec; vertical-align: top; }
.bar-row { margin: 6px 0; }
.bar-label { display: flex; justify-content: space-between; font-size: 13px; }
.bar-track { height: 10px; background: #e6ebf2; border-radius: 5px; overflow: hidden; }
.bar-fill { height: 10px; background: #1e40af; border-radius: 5px; }
.badge { display: inline-block; padding: 2px 8px; border-radius: 999px; background: #e8eefc; color: #1e40af; font-size: 12px; font-weight: 700; }
.warn { background: #fff7e6; border: 1px solid #ecd9a8; padding: 10px 12px; border-radius: 8px; }
.review-item { border: 1px solid #dbe2ec; border-radius: 8px; padding: 10px 12px; margin: 8px 0; break-inside: avoid-page; }
@media print { body { padding: 0; } .no-print { display: none !important; } }
`;

function barWidth(row: NormalizedRow): number {
  if (row.value === null) return 0;
  if (row.metricLabel.includes("1–5")) return Math.max(0, Math.min(100, (row.value / 5) * 100));
  return Math.max(0, Math.min(100, row.value * 100));
}

type AnyRecord = Record<string, unknown>;
const str = (v: unknown): string => (typeof v === "string" ? v : "");

export default function PrintReport({ view }: { view: ResultView }) {
  const { result, review, aiReport, ageBand } = view;
  const normalized = normalizeScore(result.testSlug, result.score, result.headline);
  const ai = aiReport?.content as AnyRecord | null;
  const youth =
    ageBand === "AGE_14_17" &&
    ["bigfive", "hexaco", "mbti"].includes(result.testSlug);

  return (
    <div data-print-ready="true">
      <p className="muted" style={{ margin: 0 }}>
        MindScope · 心智视界 V2.0 · 测评报告 · {result.testName} · 版本 {result.version}
      </p>
      <h1>{result.headline}</h1>
      <p className="muted">
        试卷 {result.formCode} · 用时 {Math.floor(result.durationSec / 60)} 分 {result.durationSec % 60} 秒 ·
        完成于 {new Date(result.createdAt).toLocaleString("zh-CN")} · 计分契约 {result.scoringContract}
      </p>
      {youth && (
        <p className="warn">
          青少年审慎解读提示：本测评主要基于成人样本开发，14–17 岁作答者的结果请审慎解读，不要与成人常模直接比较。
        </p>
      )}

      <h2>维度得分</h2>
      {normalized.rows.length === 0 && <p className="muted">本次作答未形成维度得分。</p>}
      {normalized.rows.map((r) => (
        <div className="bar-row" key={r.name}>
          <div className="bar-label">
            <span>{r.name}</span>
            <span>
              {r.display}（{r.metricLabel}）
            </span>
          </div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${barWidth(r)}%` }} />
          </div>
        </div>
      ))}
      {normalized.notes.length > 0 && (
        <div style={{ marginTop: 10 }}>
          {normalized.notes.map((n, i) => (
            <p className="muted" key={i} style={{ margin: "2px 0" }}>
              · {n}
            </p>
          ))}
        </div>
      )}

      {ai && (
        <>
          <h2>
            深度解读{" "}
            <span className="badge">
              {aiReport?.status === "READY" ? `AI 解读（${str(aiReport?.providerModel) || "模型"}）` : "规则解读（AI 服务不可用时由本地规则生成）"}
            </span>
          </h2>
          <p>{str(ai.overview)}</p>
          {Array.isArray(ai.dimensions) &&
            (ai.dimensions as AnyRecord[]).map((d, i) => (
              <div key={i}>
                <h3>{str(d.name)}</h3>
                <p>代表什么：{str(d.represents)}</p>
                <p>不代表什么：{str(d.doesNotRepresent)}</p>
              </div>
            ))}
          {Array.isArray(ai.interactions) && (ai.interactions as unknown[]).length > 0 && (
            <>
              <h3>维度之间的联系</h3>
              {(ai.interactions as unknown[]).map((x, i) => (
                <p key={i}>· {String(x)}</p>
              ))}
            </>
          )}
          <h3>优势</h3>
          {Array.isArray(ai.strengths) &&
            (ai.strengths as unknown[]).map((x, i) => <p key={i}>· {String(x)}</p>)}
          <h3>值得进一步观察</h3>
          {Array.isArray(ai.watchOuts) &&
            (ai.watchOuts as unknown[]).map((x, i) => <p key={i}>· {String(x)}</p>)}
          <h3>现实场景</h3>
          {Array.isArray(ai.realWorldScenarios) &&
            (ai.realWorldScenarios as AnyRecord[]).map((s, i) => (
              <p key={i}>
                <strong>{str(s.area)}：</strong>
                {str(s.text)}
              </p>
            ))}
          <h3>发展建议</h3>
          {Array.isArray(ai.suggestions) &&
            (ai.suggestions as unknown[]).map((x, i) => <p key={i}>· {String(x)}</p>)}
          <h3>科学局限</h3>
          <p>{str(ai.scientificLimits)}</p>
        </>
      )}

      <h2>逐题解析（{review.length} 题）</h2>
      {review.map((item, i) => (
        <div className="review-item" key={item.code}>
          <p style={{ margin: "0 0 4px" }}>
            <strong>第 {i + 1} 题</strong> · {item.dimensionName} ·{" "}
            {item.isCorrect === null
              ? `你的作答：${item.selected ?? "未作答"}`
              : item.isCorrect
                ? "答对了"
                : "答错了"}
          </p>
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
          <p className="muted" style={{ margin: "6px 0 0" }}>
            解析：{item.explanation}
          </p>
          <p className="muted" style={{ margin: "2px 0 0", fontSize: 12 }}>
            来源：{item.source}
          </p>
        </div>
      ))}

      <h2>科学依据与限制</h2>
      <p className="muted">
        本报告基于确定性计分（计分契约 {result.scoringContract}）与本次作答生成，不换算 IQ，不提供百分位；
        未经验证的信效度数据一律标注「暂无经过验证的数据」，不编造。单次测评不能用于临床诊断、教育分流或招聘淘汰。
      </p>
    </div>
  );
}
