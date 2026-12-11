/**
 * 心理测量学实证统计引擎（纯 TypeScript，零外部依赖）。
 *
 * 严格科学门禁：
 * - 真实样本量 N < MIN_SAMPLE_N (30) 时，返回 INSUFFICIENT_SAMPLE，绝不展示任何统计数值。
 * - N >= 30 时计算当前平台去标识化样本的初步探索统计（Cronbach's α、r_it、难度 p、区分度 D），
 *   严禁将其宣称为全国常模。
 */

export const MIN_SAMPLE_N = 30;

export const STATS_SCOPE_NOTE =
  "当前平台去标识化样本的初步探索统计（非全国代表性常模，不可用于群体常模排位或选拔）。";

export interface InsufficientSampleStats {
  status: "INSUFFICIENT_SAMPLE";
  n: number;
  minN: number;
  note: string;
}

export interface ItemPsychometricStat {
  questionId: string;
  sortOrder: number;
  dimensionCode: string;
  n: number;
  /** 客观题难度 p（答对比例）；量表题为 null */
  difficultyP: number | null;
  /** 客观题高低 27% 区分度 D；量表题为 null */
  discriminationD: number | null;
  /** 量表题校正题总相关 r_it；客观题为 null */
  correctedItemTotalR: number | null;
  missingRate: number;
  medianReactionMs: number | null;
}

export interface ScaleReliabilityStat {
  dimensionCode: string;
  itemCount: number;
  cronbachAlpha: number | null;
}

export interface VersionPsychometricReport {
  status: "OK";
  n: number;
  overallCronbachAlpha: number | null;
  byDimension: ScaleReliabilityStat[];
  items: ItemPsychometricStat[];
  scopeNote: string;
}

export type VersionPsychometricAnalysis =
  | InsufficientSampleStats
  | VersionPsychometricReport;

export interface PsychometricQuestionSpec {
  id: string;
  sortOrder: number;
  dimensionCode: string;
  assessmentMode: string;
  reverseScored: boolean;
  scaleMin?: number;
  scaleMax?: number;
  options: Array<{
    id: string;
    value: number;
    isCorrect: boolean;
  }>;
}

export interface DeidentifiedResponseRow {
  answers: Record<
    string,
    {
      selectedOptionId: string | null;
      reactionTimeMs: number | null;
    }
  >;
}

export function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function variance(values: number[]): number | null {
  if (values.length === 0) return null;
  const m = mean(values) as number;
  return values.reduce((s, v) => s + (v - m) * (v - m), 0) / values.length;
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function pearson(xs: number[], ys: number[]): number | null {
  if (xs.length !== ys.length || xs.length < 2) return null;
  const mx = mean(xs) as number;
  const my = mean(ys) as number;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    dx += (xs[i] - mx) * (xs[i] - mx);
    dy += (ys[i] - my) * (ys[i] - my);
  }
  if (dx === 0 || dy === 0) return null;
  return num / Math.sqrt(dx * dy);
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * 计算 k 题量表的 Cronbach's α。
 * matrix: 行=作答者，列=题目有效分（已做反向计分处理）。
 * 若出现负值原样返回（负 α 本身是重要的量表预警信号，不可静默截断为 0）。
 */
export function cronbachAlpha(matrix: number[][]): number | null {
  const k = matrix[0]?.length ?? 0;
  if (k < 2 || matrix.length < 2) return null;
  const itemVars: number[] = [];
  for (let j = 0; j < k; j++) {
    const col = matrix.map((row) => row[j]).filter((v) => Number.isFinite(v));
    if (col.length < 2) return null;
    const v = variance(col);
    if (v === null) return null;
    itemVars.push(v);
  }
  const totals = matrix.map((row) => row.reduce((a, b) => a + b, 0));
  const totalVar = variance(totals);
  if (totalVar === null || totalVar === 0) return null;
  return (k / (k - 1)) * (1 - itemVars.reduce((a, b) => a + b, 0) / totalVar);
}

/** 校正题总相关 r_it（计算某题与其余所有题目之和的 Pearson 相关，排除自身膨胀）。 */
export function correctedItemTotal(matrix: number[][]): Array<number | null> {
  const k = matrix[0]?.length ?? 0;
  if (k < 2 || matrix.length < 2) return Array.from({ length: k }, () => null);
  return Array.from({ length: k }, (_, j) => {
    const item = matrix.map((row) => row[j]);
    const rest = matrix.map((row) =>
      row.reduce((sum, v, idx) => (idx === j ? sum : sum + v), 0)
    );
    return pearson(item, rest);
  });
}

function resolveNumericScore(
  q: PsychometricQuestionSpec,
  selectedOptionId: string | null
): { numeric: number | null; correct: boolean | null } {
  if (!selectedOptionId) return { numeric: null, correct: null };
  const opt = q.options.find((o) => o.id === selectedOptionId);
  if (!opt) return { numeric: null, correct: null };

  const hasCorrectFlag = q.options.some((o) => o.isCorrect);
  if (q.assessmentMode === "objective_task" && hasCorrectFlag) {
    return { numeric: opt.isCorrect ? 1 : 0, correct: opt.isCorrect };
  }

  let val = opt.value;
  if (q.reverseScored) {
    const min = q.scaleMin ?? Math.min(...q.options.map((o) => o.value));
    const max = q.scaleMax ?? Math.max(...q.options.map((o) => o.value));
    val = min + max - val;
  }
  return { numeric: val, correct: null };
}

/**
 * 计算某个测评版本的去标识化心理测量学初步探索统计。
 */
export function analyzeVersionPsychometrics(
  questions: PsychometricQuestionSpec[],
  responses: DeidentifiedResponseRow[],
  minN: number = MIN_SAMPLE_N
): VersionPsychometricAnalysis {
  const n = responses.length;
  if (n < minN) {
    return {
      status: "INSUFFICIENT_SAMPLE",
      n,
      minN,
      note: `当前真实完成样本量 N=${n}（未达最低探索门槛 N=${minN}），暂不输出信度与项目分析数值。`,
    };
  }

  // 构建作答矩阵与总分（用于客观题高低 27% 区分度）
  const perRespondentScores = responses.map((row) => {
    const scores: Record<string, number | null> = {};
    const correctMap: Record<string, boolean | null> = {};
    let objectiveTotal = 0;

    for (const q of questions) {
      const ans = row.answers[q.id];
      const resolved = resolveNumericScore(q, ans?.selectedOptionId ?? null);
      scores[q.id] = resolved.numeric;
      correctMap[q.id] = resolved.correct;
      if (resolved.correct === true) objectiveTotal += 1;
    }

    return { scores, correctMap, objectiveTotal };
  });

  // 高低 27% 组（用于客观题区分度 D）
  const sortedByObj = [...perRespondentScores].sort(
    (a, b) => b.objectiveTotal - a.objectiveTotal
  );
  const groupSize = Math.max(1, Math.round(n * 0.27));
  const topGroup = sortedByObj.slice(0, groupSize);
  const bottomGroup = sortedByObj.slice(Math.max(0, n - groupSize));

  // 全量表（或全客观题）完整行矩阵，计算整体 α 与 r_it
  const completeMatrix: number[][] = [];
  for (const r of perRespondentScores) {
    const rowVals = questions.map((q) => r.scores[q.id]);
    if (rowVals.every((v): v is number => v !== null)) {
      completeMatrix.push(rowVals);
    }
  }
  const overallAlphaRaw =
    completeMatrix.length >= 2 ? cronbachAlpha(completeMatrix) : null;
  const ritList =
    completeMatrix.length >= 2
      ? correctedItemTotal(completeMatrix)
      : questions.map(() => null);

  // 分维度 α
  const dimGroups = new Map<string, PsychometricQuestionSpec[]>();
  for (const q of questions) {
    const list = dimGroups.get(q.dimensionCode) ?? [];
    list.push(q);
    dimGroups.set(q.dimensionCode, list);
  }

  const byDimension: ScaleReliabilityStat[] = [];
  for (const [dimensionCode, dimQuestions] of dimGroups.entries()) {
    const dimMatrix: number[][] = [];
    for (const r of perRespondentScores) {
      const vals = dimQuestions.map((q) => r.scores[q.id]);
      if (vals.every((v): v is number => v !== null)) {
        dimMatrix.push(vals);
      }
    }
    const alpha = dimMatrix.length >= 2 ? cronbachAlpha(dimMatrix) : null;
    byDimension.push({
      dimensionCode,
      itemCount: dimQuestions.length,
      cronbachAlpha: alpha === null ? null : round3(alpha),
    });
  }

  // 逐题指标
  const items: ItemPsychometricStat[] = questions.map((q, idx) => {
    let answeredCount = 0;
    let correctCount = 0;
    const rts: number[] = [];
    const isObjective =
      q.assessmentMode === "objective_task" &&
      q.options.some((o) => o.isCorrect);

    for (let i = 0; i < responses.length; i++) {
      const ans = responses[i].answers[q.id];
      if (ans?.selectedOptionId) {
        answeredCount += 1;
        if (typeof ans.reactionTimeMs === "number" && ans.reactionTimeMs > 0) {
          rts.push(ans.reactionTimeMs);
        }
      }
      if (perRespondentScores[i].correctMap[q.id] === true) {
        correctCount += 1;
      }
    }

    let difficultyP: number | null = null;
    let discriminationD: number | null = null;
    if (isObjective && answeredCount > 0) {
      difficultyP = round3(correctCount / answeredCount);
      const topOk =
        topGroup.filter((g) => g.correctMap[q.id] === true).length /
        topGroup.length;
      const bottomOk =
        bottomGroup.filter((g) => g.correctMap[q.id] === true).length /
        bottomGroup.length;
      discriminationD = round3(topOk - bottomOk);
    }

    const rit = ritList[idx];
    const medRt = median(rts);

    return {
      questionId: q.id,
      sortOrder: q.sortOrder,
      dimensionCode: q.dimensionCode,
      n: answeredCount,
      difficultyP,
      discriminationD,
      correctedItemTotalR:
        !isObjective && rit !== null ? round3(rit) : null,
      missingRate: round3((n - answeredCount) / n),
      medianReactionMs: medRt === null ? null : Math.round(medRt),
    };
  });

  return {
    status: "OK",
    n,
    overallCronbachAlpha:
      overallAlphaRaw === null ? null : round3(overallAlphaRaw),
    byDimension,
    items,
    scopeNote: STATS_SCOPE_NOTE,
  };
}
