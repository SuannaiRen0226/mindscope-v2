// MindScope V2.0 — live statistics service (Stage 3).
// Builds de-identified Contribution aggregates from submitted sessions
// (answers + durations only — no user/guest ids, no IPs) and runs the
// Stage 2 stats engine. N < 30 returns INSUFFICIENT_SAMPLE with the
// current N and NO statistical values (rendering fake statistics is
// forbidden); N >= 30 returns real values labelled as preliminary
// exploration statistics of the current platform sample.
import { db } from "./db";
import { loadBank } from "./bank";
import {
  MIN_SAMPLE_N,
  STATS_SCOPE_NOTE,
  analyzeLikert,
  analyzePerformance,
  type Contribution,
  type InsufficientSample,
  type LikertAnalysis,
  type PerformanceAnalysis,
} from "@/psychometrics/stats";

export type StatsResponse =
  | (InsufficientSample & { testSlug: string; scopeNote: string })
  | {
      status: "OK";
      testSlug: string;
      n: number;
      minN: number;
      scopeNote: string;
      performance?: PerformanceAnalysis;
      likert?: LikertAnalysis;
    };

const PERFORMANCE_SLUGS = new Set(["cognitive", "critical"]);
const LIKERT_SLUGS = new Set(["bigfive", "hexaco", "riasec", "values"]);

/** N counts submitted sessions of the published version (one contribution
 *  per submitted session). */
export async function statsForTest(slug: string): Promise<StatsResponse | null> {
  const bank = await loadBank(slug);
  if (!bank) return null;
  const version = await db.testVersion.findFirst({
    where: { test: { slug }, status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    select: { id: true },
  });
  if (!version) return null;

  const sessions = await db.assessmentSession.findMany({
    where: { testVersionId: version.id, status: "SUBMITTED" },
    select: {
      id: true,
      formCode: true,
      answers: { select: { questionId: true, selectedValue: true, responseTimeMs: true } },
      result: { select: { durationSec: true } },
    },
  });
  const n = sessions.length;
  if (n < MIN_SAMPLE_N) {
    return {
      status: "INSUFFICIENT_SAMPLE",
      testSlug: slug,
      n,
      minN: MIN_SAMPLE_N,
      note: n === 0 ? "未测试（暂无样本数据）" : `实测样本不足：当前 ${n} 人，满 ${MIN_SAMPLE_N} 人后展示统计`,
      scopeNote: STATS_SCOPE_NOTE,
    };
  }

  // Map questionId -> questionCode for the contribution matrices.
  const questions = await db.question.findMany({
    where: { testVersionId: version.id },
    select: { id: true, questionCode: true },
  });
  const codeById = new Map(questions.map((q) => [q.id, q.questionCode]));

  const contributions: Contribution[] = sessions.map((s) => {
    const answers: Record<string, string | number> = {};
    const responseTimeMs: Record<string, number> = {};
    for (const a of s.answers) {
      const code = codeById.get(a.questionId);
      if (!code) continue;
      const num = Number(a.selectedValue);
      answers[code] = Number.isInteger(num) && a.selectedValue.trim() !== "" && !Number.isNaN(num) && String(num) === a.selectedValue.trim()
        ? num
        : a.selectedValue;
      if (a.responseTimeMs != null) responseTimeMs[code] = a.responseTimeMs;
    }
    return {
      formCode: s.formCode,
      answers,
      durationSec: s.result?.durationSec ?? undefined,
      responseTimeMs,
    };
  });

  const out: StatsResponse = {
    status: "OK",
    testSlug: slug,
    n,
    minN: MIN_SAMPLE_N,
    scopeNote: STATS_SCOPE_NOTE,
  };
  if (PERFORMANCE_SLUGS.has(slug)) {
    const perf = analyzePerformance(bank, contributions);
    if (perf.status === "OK") out.performance = perf;
  }
  if (LIKERT_SLUGS.has(slug)) {
    const lik = analyzeLikert(bank, contributions);
    if (lik.status === "OK") out.likert = lik;
  }
  // eq / self / mbti / learning mix types: no single analysis applies;
  // the endpoint still reports the real N and the insufficient-sample
  // rule above; per-part analysis is a Stage 5 (admin) extension.
  return out;
}
