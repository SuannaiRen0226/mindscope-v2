// MindScope V2.0 — score normalisation for the AI layer (Stage 4).
// Turns the frozen, per-test score JSON into a flat list of dimension
// rows plus the test's own notes. Used by BOTH the AI prompt input and
// the deterministic fallback report, so the two paths always describe
// the same numbers. No re-scoring happens here: values are copied as-is.
export interface NormalizedRow {
  name: string;
  /** e.g. "均分（1–5）" / "正确率" / "占比" */
  metricLabel: string;
  /** Raw numeric value on its own scale, or null when unanswered. */
  value: number | null;
  /** Human-readable value, e.g. "3.80" / "75%". */
  display: string;
}

export interface NormalizedScore {
  testSlug: string;
  answered: number;
  total: number;
  rows: NormalizedRow[];
  notes: string[];
  headline: string;
}

type AnyRecord = Record<string, unknown>;
const arr = (v: unknown): AnyRecord[] => (Array.isArray(v) ? (v as AnyRecord[]) : []);
const num = (v: unknown): number | null => (typeof v === "number" ? v : null);
const str = (v: unknown): string => (typeof v === "string" ? v : "");

function meanRow(d: AnyRecord): NormalizedRow | null {
  const name = str(d.name);
  if (!name) return null;
  const m = num(d.mean);
  return {
    name,
    metricLabel: "均分（1–5）",
    value: m,
    display: m === null ? "未作答" : m.toFixed(2),
  };
}

function accuracyRow(d: AnyRecord): NormalizedRow | null {
  const name = str(d.name);
  if (!name) return null;
  const a = num(d.accuracy);
  return {
    name,
    metricLabel: "正确率",
    value: a,
    display: a === null ? "—" : `${Math.round(a * 100)}%`,
  };
}

export function normalizeScore(
  testSlug: string,
  score: AnyRecord,
  headline: string,
): NormalizedScore {
  const notes = arr(score.notes).map((n) => String(n));
  const answered = num(score.answered) ?? 0;
  const total = num(score.total) ?? 0;
  let rows: NormalizedRow[] = [];

  if (testSlug === "cognitive" || testSlug === "critical") {
    rows = arr(score.byDimension).map(accuracyRow).filter((r): r is NormalizedRow => r !== null);
  } else if (testSlug === "mbti") {
    rows = arr(score.dimensions)
      .map((d) => {
        const name = str(d.name);
        if (!name) return null;
        const pct = num(d.poleAPct);
        const noPref = d.noPreference === true;
        return {
          name,
          metricLabel: "两极倾向",
          value: pct,
          display: noPref ? "无明显偏好" : pct === null ? "未作答" : `${Math.round(pct * 100)}% : ${100 - Math.round(pct * 100)}%`,
        } satisfies NormalizedRow;
      })
      .filter((r): r is NormalizedRow => r !== null);
  } else if (testSlug === "eq") {
    const scenario = (score.scenario as AnyRecord | undefined) ?? {};
    const branches = arr(scenario.branches).map((b) => {
      const name = str(b.name);
      const ratio = num(b.ratio);
      return {
        name: `情境任务·${name}`,
        metricLabel: "得分占比",
        value: ratio,
        display: ratio === null ? "—" : `${Math.round(ratio * 100)}%`,
      } satisfies NormalizedRow;
    });
    const selfReport = arr(score.selfReport).map((d) => {
      const r = meanRow(d);
      return r ? { ...r, name: `自我报告·${r.name}` } : null;
    });
    const empathy = (score.empathy as AnyRecord | undefined) ?? {};
    const empathyRows = [empathy.perspective, empathy.resonance]
      .filter(Boolean)
      .map((d) => {
        const r = meanRow(d as AnyRecord);
        return r ? { ...r, name: `共情·${r.name}` } : null;
      });
    rows = [...branches, ...selfReport, ...empathyRows].filter(
      (r): r is NormalizedRow => r !== null,
    );
  } else if (testSlug === "phq9" || testSlug === "gad7" || testSlug === "pss") {
    const pts = num(score.pointsTotal);
    const max = num(score.pointsMax);
    const band = str(score.band);
    rows = [
      {
        name: "筛查总分",
        metricLabel: `总分（0–${max ?? "?"})`,
        value: pts,
        display:
          pts === null
            ? "未作答"
            : band
              ? `${pts} / ${max} 分（${band}）`
              : `${pts} / ${max} 分`,
      },
    ];
  } else if (testSlug === "self") {
    rows = arr(score.themes).flatMap((t) => {
      const themeName = str(t.name);
      const subs = arr(t.subConstructs).map((s) => {
        const m = meanRow({ name: `${themeName}·${str(s.key)}`, mean: num(s.mean) });
        return m;
      });
      return subs.filter((r): r is NormalizedRow => r !== null);
    });
  } else if (testSlug === "learning") {
    const task = (score.task as AnyRecord | undefined) ?? {};
    const taskRows = arr(task.byDimension).map((d) => {
      const r = accuracyRow(d);
      return r ? { ...r, name: `情境任务·${r.name}` } : null;
    });
    const selfRows = arr(score.selfReport).map((d) => {
      const r = meanRow(d);
      return r ? { ...r, name: `自我报告·${r.name}` } : null;
    });
    rows = [...taskRows, ...selfRows].filter((r): r is NormalizedRow => r !== null);
  } else {
    // bigfive / hexaco / riasec / values: dimensions with means.
    rows = arr(score.dimensions).map(meanRow).filter((r): r is NormalizedRow => r !== null);
  }

  return { testSlug, answered, total, rows, notes, headline };
}
