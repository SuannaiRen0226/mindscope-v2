import {
  pgTable,
  text,
  integer,
  boolean,
  doublePrecision,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import type {
  AIReportSections,
  CognitiveStimulusData,
  DifficultyBreakdownItem,
  DimensionScoreItem,
  RawSummaryData,
  TimingStatsData,
} from "@/types/assessment";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  role: text("role").notNull().default("user"), // 'user' | 'admin'
  privacySettings: jsonb("privacy_settings")
    .$type<{
      allowAnonymizedStats: boolean;
      retentionMode: "standard" | "minimal";
    }>()
    .notNull()
    .default({ allowAnonymizedStats: true, retentionMode: "standard" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const tests = pgTable("tests", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  category: text("category").notNull(), // cognitive | personality | mbti | emotional | psychological
  evidenceTier: text("evidence_tier").notNull(),
  evidenceBadgeText: text("evidence_badge_text").notNull(),
  description: text("description").notNull(),
  purpose: text("purpose").notNull(),
  theoreticalBasis: text("theoretical_basis").notNull(),
  limitations: text("limitations").notNull(),
  privacySummary: text("privacy_summary").notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull(),
  targetAge: text("target_age").notNull(),
  targetAudience: text("target_audience").notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  activeVersionId: text("active_version_id"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const testVersions = pgTable("test_versions", {
  id: text("id").primaryKey(),
  testId: text("test_id")
    .notNull()
    .references(() => tests.id, { onDelete: "cascade" }),
  versionNumber: integer("version_number").notNull(),
  changelog: text("changelog").notNull(),
  scoringConfig: jsonb("scoring_config")
    .$type<{
      scoringType:
        | "cognitive_objective"
        | "likert_5_mean"
        | "bipolar_preference"
        | "eq_hybrid"
        | "screening_sum"
        | "reflective_likert";
      scaleMin?: number;
      scaleMax?: number;
      allowNormPercentile: boolean;
      allowIqConversion: boolean;
      uncertaintyBandLow?: number;
      uncertaintyBandHigh?: number;
      customNotes?: string;
    }>()
    .notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  createdBy: text("created_by").notNull().default("system"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const testDimensions = pgTable("test_dimensions", {
  id: text("id").primaryKey(),
  versionId: text("version_id")
    .notNull()
    .references(() => testVersions.id, { onDelete: "cascade" }),
  code: text("code").notNull(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  description: text("description").notNull(),
  interpretationLow: text("interpretation_low").notNull(),
  interpretationMid: text("interpretation_mid").notNull(),
  interpretationHigh: text("interpretation_high").notNull(),
  poleLeft: text("pole_left"),
  poleRight: text("pole_right"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const questions = pgTable("questions", {
  id: text("id").primaryKey(),
  versionId: text("version_id")
    .notNull()
    .references(() => testVersions.id, { onDelete: "cascade" }),
  dimensionCode: text("dimension_code").notNull(),
  secondaryDimensionCode: text("secondary_dimension_code"),
  questionType: text("question_type").notNull(), // cognitive_mcq | likert_5 | situational_choice | single_choice | memory_sequence
  assessmentMode: text("assessment_mode").notNull().default("self_report"), // objective_task | self_report | situational_preference
  prompt: text("prompt").notNull(),
  stimulus: jsonb("stimulus").$type<CognitiveStimulusData | null>(),
  difficulty: text("difficulty"), // basic | medium | hard | null
  reverseScored: boolean("reverse_scored").notNull().default(false),
  timeLimitSec: integer("time_limit_sec"),
  theoreticalNote: text("theoretical_note"),
  explanation: text("explanation"),
  weight: doublePrecision("weight").notNull().default(1),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const questionOptions = pgTable("question_options", {
  id: text("id").primaryKey(),
  questionId: text("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  text: text("text").notNull(),
  value: doublePrecision("value").notNull().default(0),
  pole: text("pole"),
  isCorrect: boolean("is_correct").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const testSessions = pgTable("test_sessions", {
  id: text("id").primaryKey(),
  testId: text("test_id")
    .notNull()
    .references(() => tests.id, { onDelete: "cascade" }),
  versionId: text("version_id")
    .notNull()
    .references(() => testVersions.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  anonId: text("anon_id"),
  status: text("status").notNull().default("in_progress"), // in_progress | completed
  currentIndex: integer("current_index").notNull().default(0),
  elapsedSec: integer("elapsed_sec").notNull().default(0),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const userAnswers = pgTable("user_answers", {
  id: text("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .references(() => testSessions.id, { onDelete: "cascade" }),
  questionId: text("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  selectedOptionId: text("selected_option_id"),
  numericValue: doublePrecision("numeric_value"),
  reactionTimeMs: integer("reaction_time_ms"),
  answeredAt: timestamp("answered_at").defaultNow().notNull(),
});

export const testResults = pgTable("test_results", {
  id: text("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .unique()
    .references(() => testSessions.id, { onDelete: "cascade" }),
  testId: text("test_id")
    .notNull()
    .references(() => tests.id, { onDelete: "cascade" }),
  versionId: text("version_id")
    .notNull()
    .references(() => testVersions.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  anonId: text("anon_id"),
  scoringModel: text("scoring_model").notNull(),
  rawSummary: jsonb("raw_summary").$type<RawSummaryData>().notNull(),
  dimensionScores: jsonb("dimension_scores").$type<DimensionScoreItem[]>().notNull(),
  difficultyBreakdown: jsonb("difficulty_breakdown").$type<DifficultyBreakdownItem[] | null>(),
  timingStats: jsonb("timing_stats").$type<TimingStatsData | null>(),
  interpretationScope: text("interpretation_scope").notNull(),
  normativeNote: text("normative_note").notNull(),
  confidenceNote: text("confidence_note").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const psychometricEvidence = pgTable("psychometric_evidence", {
  id: text("id").primaryKey(),
  testId: text("test_id")
    .notNull()
    .unique()
    .references(() => tests.id, { onDelete: "cascade" }),
  developerOrTeam: text("developer_or_team").notNull(),
  theoreticalFramework: text("theoretical_framework").notNull(),
  originalPublication: text("original_publication").notNull(),
  firstPublishedYear: text("first_published_year").notNull(),
  scaleVersion: text("scale_version").notNull(),
  licenseStatus: text("license_status").notNull(),
  licenseNote: text("license_note").notNull(),
  targetAge: text("target_age").notNull(),
  targetPopulation: text("target_population").notNull(),
  scoringMethodSummary: text("scoring_method_summary").notNull(),
  reliabilityCronbachAlpha: text("reliability_cronbach_alpha").notNull(),
  reliabilityMcdonaldsOmega: text("reliability_mcdonalds_omega").notNull(),
  testRetestReliability: text("test_retest_reliability").notNull(),
  reliabilityDetail: jsonb("reliability_detail")
    .$type<Array<{ dimension: string; status: string; value: string; note: string }>>()
    .notNull(),
  validityContent: text("validity_content").notNull(),
  validityConstruct: text("validity_construct").notNull(),
  validityConvergent: text("validity_convergent").notNull(),
  validityDiscriminant: text("validity_discriminant").notNull(),
  validityCriterion: text("validity_criterion").notNull(),
  normSource: text("norm_source").notNull(),
  normSampleSize: text("norm_sample_size").notNull(),
  normSamplingMethod: text("norm_sampling_method").notNull(),
  normAgeRange: text("norm_age_range").notNull(),
  normRegionLanguage: text("norm_region_language").notNull(),
  normCollectionDate: text("norm_collection_date").notNull(),
  normVerified: boolean("norm_verified").notNull().default(false),
  languageCulturalApplicability: text("language_cultural_applicability").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const researchReferences = pgTable("research_references", {
  id: text("id").primaryKey(),
  testId: text("test_id").references(() => tests.id, { onDelete: "cascade" }),
  citation: text("citation").notNull(),
  authors: text("authors").notNull(),
  year: text("year").notNull(),
  title: text("title").notNull(),
  journalOrPublisher: text("journal_or_publisher").notNull(),
  doiOrUrl: text("doi_or_url"),
  relevanceNote: text("relevance_note").notNull(),
  verificationStatus: text("verification_status").notNull().default("verified_literature"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const aiReports = pgTable("ai_reports", {
  id: text("id").primaryKey(),
  resultId: text("result_id")
    .notNull()
    .unique()
    .references(() => testResults.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(), // external_llm | deterministic_fallback
  modelName: text("model_name").notNull(),
  promptVersion: text("prompt_version").notNull(),
  sections: jsonb("sections").$type<AIReportSections>().notNull(),
  safetyNotices: jsonb("safety_notices").$type<string[]>().notNull(),
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
});

export const consentRecords = pgTable("consent_records", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").references(() => testSessions.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  anonId: text("anon_id"),
  testId: text("test_id").references(() => tests.id, { onDelete: "cascade" }),
  policyVersion: text("policy_version").notNull(),
  acceptedPrivacy: boolean("accepted_privacy").notNull(),
  confirmedAgeOrGuardian: boolean("confirmed_age_or_guardian").notNull(),
  isUnder14: boolean("is_under_14").notNull().default(false),
  guardianConsentConfirmed: boolean("guardian_consent_confirmed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userFavorites = pgTable("user_favorites", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  anonId: text("anon_id"),
  testId: text("test_id")
    .notNull()
    .references(() => tests.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const adminAuditLogs = pgTable("admin_audit_logs", {
  id: text("id").primaryKey(),
  actorUserId: text("actor_user_id"),
  actorEmail: text("actor_email").notNull(),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  versionTag: text("version_tag"),
  summary: text("summary").notNull(),
  sourceNote: text("source_note").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userFeedbacks = pgTable("user_feedbacks", {
  id: text("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .unique()
    .references(() => testSessions.id, { onDelete: "cascade" }),
  testSlug: text("test_slug").notNull(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  anonId: text("anon_id"),
  accuracyRating: integer("accuracy_rating").notNull(), // 1-5: 报告符合/参考度
  lengthRating: text("length_rating").notNull(), // too_short | just_right | too_long
  experienceRating: integer("experience_rating").notNull(), // 1-5: 答题体验流畅度
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
