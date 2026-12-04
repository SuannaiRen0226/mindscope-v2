// MindScope V2.0 — psychometric data contracts (pure TS, zero React/DOM/DB).
// Stage 1: types + linter only. scoring.ts / shuffle.ts / stats.ts are Stage 2.

export type Difficulty = "basic" | "medium" | "hard";
export type ResponseType =
  | "single_choice"
  | "likert_5"
  | "forced_3"
  | "memory_choice";
export type ReviewStatus =
  | "reviewed"
  | "needs_review"
  | "v2_revised"
  | "v2_added";

/** Stable option identity. Rendering may shuffle display order, but scoring
 *  MUST always resolve by `key`, never by display position (V1.2 EQ bug:
 *  the highest-scoring option sat at position A in all 16 scenario items). */
export interface BankOption {
  key: string;
  text: string;
  /** Reference points for scenario / performance items (0-3). */
  pts?: number;
  /** MBTI pole this option votes for, e.g. "E" / "I". */
  pole?: string;
}

/** JSON parameters driving the parametric SVG task renderer
 *  (src/components/svg-tasks/). The renderer draws the figure from these
 *  parameters; no hand-written SVG string is stored per question. */
export interface SvgParams {
  type:
    | "rotate"
    | "mirror"
    | "mirrorRotate"
    | "paperFold"
    | "cubeNet"
    | "cuboidRotate"
    | "matrix3x3"
    | "sequence"
    | "clock"
    | "grid3x3"
    | "arrows"
    // Stage 2 additions (spatial text items converted to figures).
    // "compass": orientation turns on a compass rose (start arrow only —
    // the final bearing is the answer and is never drawn).
    // "solidView": one 3D solid from a stated viewpoint (e.g. a cylinder
    // from the side; the asked-for view is never drawn).
    // "cubePair": two cubes joined face-to-face.
    | "compass"
    | "solidView"
    | "cubePair";
  [key: string]: unknown;
}

export interface BankQuestion {
  code: string;
  dimension: string;
  subDimension?: string | null;
  difficulty: Difficulty | null;
  responseType: ResponseType;
  /** Display stem. For memory items this is the question asked AFTER the
   *  stimulus is presented; the stimulus itself lives in `stimulus`. */
  stem: string;
  /** IPIP-50 English original (Stage 5 backfill from V1.2 `_B5` comments).
   *  Metadata only — never used by scoring. */
  enStem?: string;
  options?: BankOption[];
  /** Likert statement text (responseType likert_5). */
  likertText?: string;
  /** Memory stimulus shown before the question (e.g. "7 3 9 2"). */
  stimulus?: string | null;
  stimulusClass?: string | null;
  /** Index into `options` (canonical order) for single-choice items. */
  answer?: number;
  reverseScored?: boolean;
  explanation: string;
  source: string;
  designBasis?: string;
  reviewStatus: ReviewStatus;
  svg?: SvgParams | null;
  /** Cognitive classic 48 fixed form (V1.1 items, indices 0-47). */
  classic?: boolean;
  /** V1.2 memory sub-task kind, normalised into subDimension. */
  kind?: string;
}

export interface BankDimension {
  key: string;
  name: string;
  group?: string | null;
  subConstructs: string[];
  description: string;
  displayOrder: number;
}

export interface BankTest {
  slug: string;
  /** Unified 7-category taxonomy (Stage 1 fix: V1.2 had 8 render categories). */
  category: string;
  v12Category?: string;
  name: string;
  enName: string;
  typeLabel: string;
  evidenceTier: string;
  ageMin: number;
  minutes: number;
  level: "basic" | "standard" | "advanced";
  version: string;
  purpose: string;
  theory: string;
  limits: string;
  privacy: string;
  scoring: string;
  dimensions: BankDimension[];
  questions: BankQuestion[];
  scoringConfig: Record<string, unknown>;
}

export interface BankReference {
  title: string;
  authors: string;
  year: number | null;
  src: string;
  link: string;
  note: string;
  tests: string[];
}

export interface BankBlueprint {
  test: string;
  construct: string;
  sub: string;
  method: string;
  mapping: string;
  scoring: string;
  expected: string;
  forbidden: string;
  analysis: string;
  reliability: string;
  youth: string;
}
