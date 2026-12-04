// MindScope V2.0 — bank loading from the database (Stage 3).
// The DB is the source of truth for what is served; the in-memory
// src/data/* banks are the seed source. Questions have no explicit order
// column, but every bank file stores questions in questionCode order and
// the seed inserts in that order, so `orderBy questionCode` reproduces
// the bank order deterministically (verified by tests/unit/bank-db.test.ts).
import { db } from "./db";
import type {
  BankOption,
  BankQuestion,
  BankTest,
  Difficulty,
  ResponseType,
  ReviewStatus,
  SvgParams,
} from "@/psychometrics/types";
import { buildCognitiveForm, type CognitiveFormCode } from "@/psychometrics/scoring";
import { shuffleOptions } from "@/psychometrics/shuffle";

interface PayloadJson {
  options?: BankOption[];
  likertText?: string;
  enStem?: string;
  stimulus?: string | null;
  stimulusClass?: string | null;
  svg?: SvgParams | null;
  classic?: boolean;
  kind?: string;
}

interface ScoringKeyJson {
  answer?: number;
  options?: { key: string; pts?: number | null }[];
  poles?: { key: string; pole?: string }[];
  reverseScored?: boolean;
}

function asPayload(v: unknown): PayloadJson {
  return (v ?? {}) as PayloadJson;
}

function asScoringKey(v: unknown): ScoringKeyJson {
  return (v ?? {}) as ScoringKeyJson;
}

/** Load one published test version from the DB and rebuild the BankTest
 *  shape the Stage 2 scoring engine consumes. Returns null when the
 *  test or its published version is missing. */
export async function loadBank(slug: string): Promise<BankTest | null> {
  const test = await db.test.findUnique({
    where: { slug },
    include: {
      versions: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 1,
        include: {
          dimensions: { orderBy: { displayOrder: "asc" } },
          questions: { orderBy: { questionCode: "asc" } },
          evidence: { take: 1 },
        },
      },
    },
  });
  if (!test || test.versions.length === 0) return null;
  const version = test.versions[0];
  const dimById = new Map(version.dimensions.map((d) => [d.id, d]));

  const questions: BankQuestion[] = version.questions.map((q) => {
    const payload = asPayload(q.payloadJson);
    const key = asScoringKey(q.scoringKeyJson);
    const options: BankOption[] | undefined = payload.options?.map((o) => {
      const pts = key.options?.find((k) => k.key === o.key)?.pts ?? undefined;
      const pole = key.poles?.find((k) => k.key === o.key)?.pole;
      return { key: o.key, text: o.text, pts: pts ?? undefined, pole };
    });
    return {
      code: q.questionCode,
      dimension: dimById.get(q.dimensionId ?? "")?.key ?? "",
      subDimension: q.subDimension,
      difficulty: (q.difficulty ?? null) as Difficulty | null,
      responseType: q.responseType as ResponseType,
      stem: q.stem,
      enStem: payload.enStem,
      options,
      likertText: payload.likertText,
      stimulus: payload.stimulus ?? null,
      stimulusClass: payload.stimulusClass ?? null,
      answer: key.answer,
      reverseScored: q.reverseScored,
      explanation: q.explanation,
      source: q.source,
      designBasis: q.designBasis,
      reviewStatus: q.reviewStatus as ReviewStatus,
      svg: payload.svg ?? null,
      classic: payload.classic,
      kind: payload.kind,
    };
  });

  return {
    slug: test.slug,
    category: test.category,
    v12Category: test.v12Category ?? undefined,
    name: test.name,
    enName: test.enName,
    typeLabel: test.typeLabel,
    evidenceTier: test.evidenceTier,
    ageMin: test.ageMin,
    minutes: test.minutes,
    level: test.level as BankTest["level"],
    version: version.versionCode,
    purpose: "",
    theory: version.evidence[0]?.theoryBasis ?? "",
    limits: "",
    privacy: "",
    scoring: "",
    dimensions: version.dimensions.map((d) => ({
      key: d.key,
      name: d.name,
      group: d.group,
      subConstructs: Array.isArray(d.subConstructs) ? (d.subConstructs as string[]) : [],
      description: d.description,
      displayOrder: d.displayOrder,
    })),
    questions,
    scoringConfig: (version.scoringConfigJson ?? {}) as Record<string, unknown>,
  };
}

/** Load a specific version by id (Stage 5: publish-time linting and the
 *  admin dashboard read any version, not only the published one). */
export async function loadBankByVersionId(versionId: string): Promise<BankTest | null> {
  const version = await db.testVersion.findUnique({
    where: { id: versionId },
    include: {
      test: true,
      dimensions: { orderBy: { displayOrder: "asc" } },
      questions: { orderBy: { questionCode: "asc" } },
      evidence: { take: 1 },
    },
  });
  if (!version) return null;
  const test = version.test;
  const dimById = new Map(version.dimensions.map((d) => [d.id, d]));
  const questions: BankQuestion[] = version.questions.map((q) => {
    const payload = asPayload(q.payloadJson);
    const key = asScoringKey(q.scoringKeyJson);
    const options: BankOption[] | undefined = payload.options?.map((o) => {
      const pts = key.options?.find((k) => k.key === o.key)?.pts ?? undefined;
      const pole = key.poles?.find((k) => k.key === o.key)?.pole;
      return { key: o.key, text: o.text, pts: pts ?? undefined, pole };
    });
    return {
      code: q.questionCode,
      dimension: dimById.get(q.dimensionId ?? "")?.key ?? "",
      subDimension: q.subDimension,
      difficulty: (q.difficulty ?? null) as Difficulty | null,
      responseType: q.responseType as ResponseType,
      stem: q.stem,
      enStem: payload.enStem,
      options,
      likertText: payload.likertText,
      stimulus: payload.stimulus ?? null,
      stimulusClass: payload.stimulusClass ?? null,
      answer: key.answer,
      reverseScored: q.reverseScored,
      explanation: q.explanation,
      source: q.source,
      designBasis: q.designBasis,
      reviewStatus: q.reviewStatus as ReviewStatus,
      svg: payload.svg ?? null,
      classic: payload.classic,
      kind: payload.kind,
    };
  });
  return {
    slug: test.slug,
    category: test.category,
    v12Category: test.v12Category ?? undefined,
    name: test.name,
    enName: test.enName,
    typeLabel: test.typeLabel,
    evidenceTier: test.evidenceTier,
    ageMin: test.ageMin,
    minutes: test.minutes,
    level: test.level as BankTest["level"],
    version: version.versionCode,
    purpose: "",
    theory: version.evidence[0]?.theoryBasis ?? "",
    limits: "",
    privacy: "",
    scoring: "",
    dimensions: version.dimensions.map((d) => ({
      key: d.key,
      name: d.name,
      group: d.group,
      subConstructs: Array.isArray(d.subConstructs) ? (d.subConstructs as string[]) : [],
      description: d.description,
      displayOrder: d.displayOrder,
    })),
    questions,
    scoringConfig: (version.scoringConfigJson ?? {}) as Record<string, unknown>,
  };
}

export interface TestMeta {
  slug: string;
  category: string;
  name: string;
  enName: string;
  typeLabel: string;
  evidenceTier: string;
  ageMin: number;
  minutes: number;
  level: string;
  version: string;
  /** Total items in the bank. */
  bankTotal: number;
  /** Items in one sitting (cognitive: per form; others: bank total). */
  perSitting: number | Record<string, number>;
  dimensions: { key: string; name: string; group: string | null; description: string }[];
}

/** Lightweight list of all active tests with bank vs per-sitting counts. */
export async function listTests(): Promise<TestMeta[]> {
  const tests = await db.test.findMany({
    where: { isActive: true },
    orderBy: { slug: "asc" },
    include: {
      versions: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 1,
        include: {
          dimensions: { orderBy: { displayOrder: "asc" } },
          _count: { select: { questions: true } },
        },
      },
    },
  });
  return tests
    .filter((t) => t.versions.length > 0)
    .map((t) => {
      const v = t.versions[0];
      const bankTotal = v._count.questions;
      return {
        slug: t.slug,
        category: t.category,
        name: t.name,
        enName: t.enName,
        typeLabel: t.typeLabel,
        evidenceTier: t.evidenceTier,
        ageMin: t.ageMin,
        minutes: t.minutes,
        level: t.level,
        version: v.versionCode,
        bankTotal,
        perSitting:
          t.slug === "cognitive"
            ? { "COG-CLASSIC-48": 48, "COG-FORM-64": 64, "COG-FORM-80": 80 }
            : bankTotal,
        dimensions: v.dimensions.map((d) => ({
          key: d.key,
          name: d.name,
          group: d.group,
          description: d.description,
        })),
      };
    });
}

// ---------------------------------------------------------------------------
// Client-safe question view (Stage 3): scoring keys never leave the server.
// ---------------------------------------------------------------------------

export interface PublicOption {
  key: string;
  text: string;
}

export interface PublicQuestion {
  code: string;
  index: number;
  dimension: string;
  dimensionName: string;
  subDimension: string | null;
  difficulty: string | null;
  responseType: ResponseType;
  stem: string;
  likertText?: string;
  stimulus?: string | null;
  stimulusClass?: string | null;
  options: PublicOption[];
  svg?: SvgParams | null;
  /** Memory items only: "practice" (skippable) vs "standard" (fixed 6 s). */
  memoryMode?: "practice" | "standard";
  explanation?: never;
  answer?: never;
}

/**
 * Build the presentation view of a session's questions: in item order,
 * options deterministically shuffled by hash(sessionId + questionCode),
 * scoring keys stripped. Memory items alternate practice/standard
 * presentation by position (first memory item = practice, rest standard)
 * — the mode is derived from position, never from the answer.
 */
export function publicQuestions(
  bank: BankTest,
  itemOrder: string[],
  sessionId: string,
): PublicQuestion[] {
  const byCode = new Map(bank.questions.map((q) => [q.code, q]));
  const dimName = new Map(bank.dimensions.map((d) => [d.key, d.name]));
  let memorySeen = 0;
  return itemOrder
    .map((code, i) => {
      const q = byCode.get(code);
      if (!q) return null;
      const shuffled = shuffleOptions(q, sessionId);
      const options: PublicOption[] = shuffled.displayKeys.map((key) => {
        const opt = (q.options ?? []).find((o) => o.key === key);
        return { key, text: opt?.text ?? key };
      });
      const pq: PublicQuestion = {
        code: q.code,
        index: i,
        dimension: q.dimension,
        dimensionName: dimName.get(q.dimension) ?? q.dimension,
        subDimension: q.subDimension ?? null,
        difficulty: q.difficulty,
        responseType: q.responseType,
        stem: q.stem,
        likertText: q.likertText,
        stimulus: q.stimulus ?? null,
        stimulusClass: q.stimulusClass ?? null,
        options,
        svg: q.svg ?? null,
      };
      if (q.responseType === "memory_choice") {
        // First memory item in the session is the practice presentation
        // (skippable); all later ones are standard fixed-6 s.
        pq.memoryMode = memorySeen === 0 ? "practice" : "standard";
        memorySeen += 1;
      }
      return pq;
    })
    .filter((q): q is PublicQuestion => q !== null);
}

/** Item order + form for a new session. Cognitive forms are built with
 *  the session id as seed, so every session draws its own deterministic
 *  64/80 form; the classic 48 form is fixed. */
export function buildSessionItems(
  bank: BankTest,
  sessionId: string,
  formCode: string,
): { itemOrder: string[]; formCode: string } {
  if (bank.slug === "cognitive") {
    const valid: CognitiveFormCode[] = ["COG-CLASSIC-48", "COG-FORM-64", "COG-FORM-80"];
    const form = valid.includes(formCode as CognitiveFormCode)
      ? (formCode as CognitiveFormCode)
      : "COG-FORM-64";
    const built = buildCognitiveForm(bank, form, sessionId);
    return { itemOrder: built.items.map((q) => q.code), formCode: form };
  }
  return { itemOrder: bank.questions.map((q) => q.code), formCode: `${bank.slug}-standard` };
}

/** Rebuild the exact cognitive form a session used, from its stored
 *  item order (the form is fully determined by the item order). */
export function rebuildCognitiveForm(
  bank: BankTest,
  formCode: string,
  itemOrder: string[],
): ReturnType<typeof buildCognitiveForm> {
  const byCode = new Map(bank.questions.map((q) => [q.code, q]));
  const items = itemOrder.map((c) => byCode.get(c)).filter((q): q is BankQuestion => !!q);
  const perDimension: Record<string, number> = {};
  const difficultyPerDimension: Record<string, Record<string, number>> = {};
  for (const q of items) {
    perDimension[q.dimension] = (perDimension[q.dimension] ?? 0) + 1;
    const d = (difficultyPerDimension[q.dimension] ??= {});
    d[q.difficulty ?? "null"] = (d[q.difficulty ?? "null"] ?? 0) + 1;
  }
  return {
    formCode: formCode as CognitiveFormCode,
    items,
    perDimension,
    difficultyPerDimension,
    memoryBlock: { retention: [], operation: [] },
    seed: "",
  };
}
