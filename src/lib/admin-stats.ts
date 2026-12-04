// MindScope V2.0 — admin item-analysis dashboard (Stage 5).
// Reads ONLY the de-identified ResearchContribution rows of one
// TestVersion (no userId / sessionId / IP ever exists there) and runs the
// Stage 2 stats engine over them in memory. N < 30 returns
// INSUFFICIENT_SAMPLE with the current N and NO statistical values —
// the dashboard locks the numbers, it never invents them.
// N >= 30 is exercised by unit tests with synthetic in-memory data
// (tests/unit/admin.test.ts), never by writing fake rows into the DB.
import { db } from "@/lib/db";
import { loadBankByVersionId } from "@/lib/bank";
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

const PERFORMANCE_SLUGS = new Set(["cognitive", "critical"]);
const LIKERT_SLUGS = new Set(["bigfive", "hexaco", "riasec", "values"]);

export type VersionDashboard =
  | {
      status: "INSUFFICIENT_SAMPLE";
      testSlug: string;
      versionCode: string;
      n: number;
      minN: number;
      note: string;
      scopeNote: string;
    }
  | {
      status: "OK";
      testSlug: string;
      versionCode: string;
      n: number;
      minN: number;
      scopeNote: string;
      performance?: PerformanceAnalysis;
      likert?: LikertAnalysis;
    };

/** Convert stored answer matrices ({code: {value, responseTimeMs}}) into
 *  the Contribution shape the stats engine consumes. Pure — unit-testable. */
export function contributionsFromRows(
  rows: { formCode: string; answersMatrixJson: unknown; durationSec: number }[],
): Contribution[] {
  return rows.map((r) => {
    const matrix = (r.answersMatrixJson ?? {}) as Record<
      string,
      { value?: string | number; responseTimeMs?: number | null }
    >;
    const answers: Record<string, string | number> = {};
    const responseTimeMs: Record<string, number> = {};
    for (const [code, detail] of Object.entries(matrix)) {
      if (detail && typeof detail === "object" && "value" in detail) {
        answers[code] = detail.value as string | number;
        if (typeof detail.responseTimeMs === "number") responseTimeMs[code] = detail.responseTimeMs;
      }
    }
    return { formCode: r.formCode, answers, durationSec: r.durationSec, responseTimeMs };
  });
}

export async function versionDashboard(versionId: string): Promise<VersionDashboard | null> {
  const bank = await loadBankByVersionId(versionId);
  if (!bank) return null;
  const rows = await db.researchContribution.findMany({
    where: { testVersionId: versionId },
    select: { formCode: true, answersMatrixJson: true, durationSec: true },
  });
  const n = rows.length;
  if (n < MIN_SAMPLE_N) {
    const insufficient: InsufficientSample = {
      status: "INSUFFICIENT_SAMPLE",
      n,
      minN: MIN_SAMPLE_N,
      note: n === 0 ? "未测试（暂无样本数据）" : `实测样本不足：当前 ${n} 人，需 N >= ${MIN_SAMPLE_N}`,
    };
    return { ...insufficient, testSlug: bank.slug, versionCode: bank.version, scopeNote: STATS_SCOPE_NOTE };
  }
  const contributions = contributionsFromRows(rows);
  const out: VersionDashboard = {
    status: "OK",
    testSlug: bank.slug,
    versionCode: bank.version,
    n,
    minN: MIN_SAMPLE_N,
    scopeNote: STATS_SCOPE_NOTE,
  };
  if (PERFORMANCE_SLUGS.has(bank.slug)) {
    const perf = analyzePerformance(bank, contributions);
    if (perf.status === "OK") out.performance = perf;
  }
  if (LIKERT_SLUGS.has(bank.slug)) {
    const lik = analyzeLikert(bank, contributions);
    if (lik.status === "OK") out.likert = lik;
  }
  return out;
}
