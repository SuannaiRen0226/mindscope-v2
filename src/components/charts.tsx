// MindScope V2.0 — result charts (Stage 3, Recharts).
// Hard rule: charts with different units NEVER share one coordinate
// system. Each component below owns exactly one unit and one scale:
//   - LikertMeanChart: means on the 1–5 scale, domain [1, 5].
//   - RatioChart: proportions on 0–1, domain [0, 1] (accuracy / ratios).
//   - MbtiChart: pole-A share in percent, domain [0, 100], with the
//     45%–55% no-preference band drawn and × shown, never re-judged.
// EQ's three parts each get their own chart instance with its own scale.
"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const BLUE = "#2f6db3";
const VIOLET = "#6d5ba8";
const GRID = "#c3d0de";
const TICK = "#5a7288";

export interface LabeledValue {
  name: string;
  value: number | null;
}

function ChartShell({ height, children }: { height: number; children: React.ReactNode }) {
  return (
    <div style={{ width: "100%", height, minWidth: 0 }} role="img" aria-label="结果图表">
      <ResponsiveContainer width="100%" height="100%">
        {children as React.ReactElement}
      </ResponsiveContainer>
    </div>
  );
}

/** Likert means, 1–5 scale only. */
export function LikertMeanChart({ data, title }: { data: LabeledValue[]; title: string }) {
  const rows = data.map((d) => ({ name: d.name, mean: d.value ?? 0, has: d.value !== null }));
  return (
    <figure style={{ margin: 0 }}>
      <figcaption style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{title}（均分，1–5 分）</figcaption>
      <ChartShell height={Math.max(180, rows.length * 44)}>
        <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 40, top: 4, bottom: 4 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="3 3" />
          <XAxis type="number" domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: TICK, fontSize: 12 }} />
          <YAxis type="category" dataKey="name" width={110} tick={{ fill: TICK, fontSize: 12 }} />
          <Tooltip formatter={(v) => [`${v} 分`, "均分"]} />
          <Bar dataKey="mean" fill={BLUE} radius={[0, 4, 4, 0]}>
            {rows.map((r, i) => (
              <Cell key={i} fill={r.has ? BLUE : "#b9c6d4"} />
            ))}
            <LabelList dataKey="mean" position="right" formatter={(v: number) => (v === 0 ? "未作答" : v.toFixed(2))} style={{ fontSize: 12, fill: TICK }} />
          </Bar>
        </BarChart>
      </ChartShell>
    </figure>
  );
}

/** Proportions (accuracy / ratio), 0–1 scale only. Values shown as %. */
export function RatioChart({ data, title }: { data: LabeledValue[]; title: string }) {
  const rows = data.map((d) => ({ name: d.name, pct: d.value === null ? 0 : Math.round(d.value * 100), has: d.value !== null }));
  return (
    <figure style={{ margin: 0 }}>
      <figcaption style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{title}（正确率，0–100%）</figcaption>
      <ChartShell height={Math.max(180, rows.length * 44)}>
        <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 48, top: 4, bottom: 4 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="3 3" />
          <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: TICK, fontSize: 12 }} />
          <YAxis type="category" dataKey="name" width={110} tick={{ fill: TICK, fontSize: 12 }} />
          <Tooltip formatter={(v) => [`${v}%`, "正确率"]} />
          <Bar dataKey="pct" fill={VIOLET} radius={[0, 4, 4, 0]}>
            {rows.map((r, i) => (
              <Cell key={i} fill={r.has ? VIOLET : "#b9c6d4"} />
            ))}
            <LabelList dataKey="pct" position="right" formatter={(v: number) => `${v}%`} style={{ fontSize: 12, fill: TICK }} />
          </Bar>
        </BarChart>
      </ChartShell>
    </figure>
  );
}

/** MBTI: pole-A share per dimension, 0–100%, with the 45–55% band.
 *  `preference` and `noPreference` come straight from the frozen score;
 *  this component never re-judges them. */
export interface MbtiRow {
  key: string;
  name: string;
  poleA: string;
  poleB: string;
  poleAPct: number | null;
  preference: string;
  noPreference: boolean;
}

export function MbtiChart({ rows }: { rows: MbtiRow[] }) {
  const data = rows.map((r) => ({
    name: `${r.name}（${r.poleA}–${r.poleB}）`,
    pct: r.poleAPct === null ? 50 : Math.round(r.poleAPct * 100),
    has: r.poleAPct !== null,
    preference: r.preference,
    noPreference: r.noPreference,
  }));
  return (
    <figure style={{ margin: 0 }}>
      <figcaption style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
        各维度倾向占比（% 为 {data[0]?.name.split("（")[1]?.replace("）", "") ?? ""} 中第一极的占比；45%–55% 阴影区为无明显偏好）
      </figcaption>
      <ChartShell height={Math.max(200, rows.length * 56)}>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 64, top: 4, bottom: 4 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="3 3" />
          <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: TICK, fontSize: 12 }} />
          <YAxis type="category" dataKey="name" width={150} tick={{ fill: TICK, fontSize: 12 }} />
          {/* Guard: Recharts may call the formatter with no payload entry
              (e.g. on a re-render while the tooltip is inactive); an
              unguarded read crashed the MBTI result page in Stage 4
              E2E (TypeError: reading 'payload' of undefined). */}
          <Tooltip
            formatter={(v, _name, props) => [
              `${v}%`,
              `倾向：${(props?.payload as { preference: string } | undefined)?.preference ?? "—"}`,
            ]}
          />
          <ReferenceArea x1={45} x2={55} fill={VIOLET} fillOpacity={0.12} />
          <Bar dataKey="pct" fill={BLUE} radius={[0, 4, 4, 0]}>
            {data.map((r, i) => (
              <Cell key={i} fill={r.has ? (r.noPreference ? "#8aa5bd" : BLUE) : "#b9c6d4"} />
            ))}
            <LabelList
              dataKey="pct"
              position="right"
              formatter={(_v: number, entry: unknown) => {
                // Same hazard as the Tooltip above: Recharts may call the
                // formatter with an undefined entry on re-render.
                const p = (entry as { payload?: { preference: string; has: boolean } } | undefined)?.payload;
                if (!p) return "";
                return p.has ? `${p.preference === "×" ? "× 无明显偏好" : p.preference}` : "未作答";
              }}
              style={{ fontSize: 12, fill: TICK }}
            />
          </Bar>
        </BarChart>
      </ChartShell>
    </figure>
  );
}
