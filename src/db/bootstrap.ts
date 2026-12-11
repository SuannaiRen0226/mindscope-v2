export const SCHEMA_BOOTSTRAP_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  display_name text NOT NULL,
  role text NOT NULL DEFAULT 'user',
  privacy_settings jsonb NOT NULL DEFAULT '{"allowAnonymizedStats":true,"retentionMode":"standard"}'::jsonb,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tests (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text NOT NULL,
  category text NOT NULL,
  evidence_tier text NOT NULL,
  evidence_badge_text text NOT NULL,
  description text NOT NULL,
  purpose text NOT NULL,
  theoretical_basis text NOT NULL,
  limitations text NOT NULL,
  privacy_summary text NOT NULL,
  estimated_minutes integer NOT NULL,
  target_age text NOT NULL,
  target_audience text NOT NULL,
  is_published boolean NOT NULL DEFAULT true,
  active_version_id text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS test_versions (
  id text PRIMARY KEY,
  test_id text NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  version_number integer NOT NULL,
  changelog text NOT NULL,
  scoring_config jsonb NOT NULL,
  is_published boolean NOT NULL DEFAULT true,
  created_by text NOT NULL DEFAULT 'system',
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS test_dimensions (
  id text PRIMARY KEY,
  version_id text NOT NULL REFERENCES test_versions(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  short_name text NOT NULL,
  description text NOT NULL,
  interpretation_low text NOT NULL,
  interpretation_mid text NOT NULL,
  interpretation_high text NOT NULL,
  pole_left text,
  pole_right text,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS questions (
  id text PRIMARY KEY,
  version_id text NOT NULL REFERENCES test_versions(id) ON DELETE CASCADE,
  dimension_code text NOT NULL,
  secondary_dimension_code text,
  question_type text NOT NULL,
  assessment_mode text NOT NULL DEFAULT 'self_report',
  prompt text NOT NULL,
  stimulus jsonb,
  difficulty text,
  reverse_scored boolean NOT NULL DEFAULT false,
  time_limit_sec integer,
  theoretical_note text,
  explanation text,
  weight double precision NOT NULL DEFAULT 1,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS question_options (
  id text PRIMARY KEY,
  question_id text NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  label text NOT NULL,
  text text NOT NULL,
  value double precision NOT NULL DEFAULT 0,
  pole text,
  is_correct boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS test_sessions (
  id text PRIMARY KEY,
  test_id text NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  version_id text NOT NULL REFERENCES test_versions(id) ON DELETE CASCADE,
  user_id text REFERENCES users(id) ON DELETE SET NULL,
  anon_id text,
  status text NOT NULL DEFAULT 'in_progress',
  current_index integer NOT NULL DEFAULT 0,
  elapsed_sec integer NOT NULL DEFAULT 0,
  started_at timestamp NOT NULL DEFAULT now(),
  completed_at timestamp
);

CREATE TABLE IF NOT EXISTS user_answers (
  id text PRIMARY KEY,
  session_id text NOT NULL REFERENCES test_sessions(id) ON DELETE CASCADE,
  question_id text NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  selected_option_id text,
  numeric_value double precision,
  reaction_time_ms integer,
  answered_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS test_results (
  id text PRIMARY KEY,
  session_id text NOT NULL UNIQUE REFERENCES test_sessions(id) ON DELETE CASCADE,
  test_id text NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  version_id text NOT NULL REFERENCES test_versions(id) ON DELETE CASCADE,
  user_id text REFERENCES users(id) ON DELETE SET NULL,
  anon_id text,
  scoring_model text NOT NULL,
  raw_summary jsonb NOT NULL,
  dimension_scores jsonb NOT NULL,
  difficulty_breakdown jsonb,
  timing_stats jsonb,
  interpretation_scope text NOT NULL,
  normative_note text NOT NULL,
  confidence_note text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS psychometric_evidence (
  id text PRIMARY KEY,
  test_id text NOT NULL UNIQUE REFERENCES tests(id) ON DELETE CASCADE,
  developer_or_team text NOT NULL,
  theoretical_framework text NOT NULL,
  original_publication text NOT NULL,
  first_published_year text NOT NULL,
  scale_version text NOT NULL,
  license_status text NOT NULL,
  license_note text NOT NULL,
  target_age text NOT NULL,
  target_population text NOT NULL,
  scoring_method_summary text NOT NULL,
  reliability_cronbach_alpha text NOT NULL,
  reliability_mcdonalds_omega text NOT NULL,
  test_retest_reliability text NOT NULL,
  reliability_detail jsonb NOT NULL,
  validity_content text NOT NULL,
  validity_construct text NOT NULL,
  validity_convergent text NOT NULL,
  validity_discriminant text NOT NULL,
  validity_criterion text NOT NULL,
  norm_source text NOT NULL,
  norm_sample_size text NOT NULL,
  norm_sampling_method text NOT NULL,
  norm_age_range text NOT NULL,
  norm_region_language text NOT NULL,
  norm_collection_date text NOT NULL,
  norm_verified boolean NOT NULL DEFAULT false,
  language_cultural_applicability text NOT NULL,
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS research_references (
  id text PRIMARY KEY,
  test_id text REFERENCES tests(id) ON DELETE CASCADE,
  citation text NOT NULL,
  authors text NOT NULL,
  year text NOT NULL,
  title text NOT NULL,
  journal_or_publisher text NOT NULL,
  doi_or_url text,
  relevance_note text NOT NULL,
  verification_status text NOT NULL DEFAULT 'verified_literature',
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_reports (
  id text PRIMARY KEY,
  result_id text NOT NULL UNIQUE REFERENCES test_results(id) ON DELETE CASCADE,
  provider text NOT NULL,
  model_name text NOT NULL,
  prompt_version text NOT NULL,
  sections jsonb NOT NULL,
  safety_notices jsonb NOT NULL,
  generated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS consent_records (
  id text PRIMARY KEY,
  session_id text REFERENCES test_sessions(id) ON DELETE CASCADE,
  user_id text REFERENCES users(id) ON DELETE SET NULL,
  anon_id text,
  test_id text REFERENCES tests(id) ON DELETE CASCADE,
  policy_version text NOT NULL,
  accepted_privacy boolean NOT NULL,
  confirmed_age_or_guardian boolean NOT NULL,
  is_under_14 boolean NOT NULL DEFAULT false,
  guardian_consent_confirmed boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_favorites (
  id text PRIMARY KEY,
  user_id text REFERENCES users(id) ON DELETE CASCADE,
  anon_id text,
  test_id text NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id text PRIMARY KEY,
  actor_user_id text,
  actor_email text NOT NULL,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id text NOT NULL,
  version_tag text,
  summary text NOT NULL,
  source_note text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_feedbacks (
  id text PRIMARY KEY,
  session_id text NOT NULL UNIQUE REFERENCES test_sessions(id) ON DELETE CASCADE,
  test_slug text NOT NULL,
  user_id text REFERENCES users(id) ON DELETE SET NULL,
  anon_id text,
  accuracy_rating integer NOT NULL,
  length_rating text NOT NULL,
  experience_rating integer NOT NULL,
  comment text,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_test_versions_test_id ON test_versions(test_id);
CREATE INDEX IF NOT EXISTS idx_test_dimensions_version_id ON test_dimensions(version_id);
CREATE INDEX IF NOT EXISTS idx_questions_version_id ON questions(version_id);
CREATE INDEX IF NOT EXISTS idx_question_options_question_id ON question_options(question_id);
CREATE INDEX IF NOT EXISTS idx_test_sessions_user_id ON test_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_test_sessions_anon_id ON test_sessions(anon_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_answers_session_question ON user_answers(session_id, question_id);
CREATE INDEX IF NOT EXISTS idx_test_results_user_id ON test_results(user_id);
CREATE INDEX IF NOT EXISTS idx_test_results_anon_id ON test_results(anon_id);
CREATE INDEX IF NOT EXISTS idx_user_feedbacks_test_slug ON user_feedbacks(test_slug);
`;
