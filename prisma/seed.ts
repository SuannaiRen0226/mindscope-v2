// MindScope V2.0 — idempotent seed (Stage 1).
// Reads src/data/* (migrated from V1.2, defects fixed per CHANGELOG_STAGE1.md)
// and writes Tests / TestVersions (v2.0.0, PUBLISHED) / Dimensions /
// Questions / PsychometricEvidence / ResearchReference.
//
// Immutability guard: if a PUBLISHED version already has sessions, the seed
// refuses to touch its questions and aborts — publish a cloned new version
// instead. On a fresh/dev DB it upserts and replaces the version's questions.
import { PrismaClient, Prisma, ReviewStatus, Difficulty, ResponseType } from "@prisma/client";
import { ALL_BANKS } from "../src/data/index";
import { REFERENCES, BLUEPRINTS } from "../src/data/references";
import type { BankQuestion } from "../src/psychometrics/types";

const db = new PrismaClient();

const DIFF: Record<string, Difficulty> = { basic: "basic", medium: "medium", hard: "hard" };
const RTYPE: Record<string, ResponseType> = {
  single_choice: "single_choice",
  likert_5: "likert_5",
  forced_3: "forced_3",
  memory_choice: "memory_choice",
};
const REVIEW: Record<string, ReviewStatus> = {
  reviewed: "reviewed",
  needs_review: "needs_review",
  v2_revised: "v2_revised",
  v2_added: "v2_added",
};

function payloadFor(q: BankQuestion): Record<string, unknown> {
  const p: Record<string, unknown> = {};
  if (q.options) p.options = q.options;
  if (q.likertText) p.likertText = q.likertText;
  if (q.enStem) p.enStem = q.enStem;
  if (q.stimulus) p.stimulus = q.stimulus;
  if (q.stimulusClass) p.stimulusClass = q.stimulusClass;
  if (q.svg) p.svg = q.svg;
  if (q.classic !== undefined) p.classic = q.classic;
  if (q.kind) p.kind = q.kind;
  return p;
}

function scoringKeyFor(q: BankQuestion): Record<string, unknown> {
  if (q.responseType === "single_choice" || q.responseType === "memory_choice") {
    return { answer: q.answer, options: (q.options ?? []).map((o) => ({ key: o.key, pts: o.pts ?? null })) };
  }
  if (q.responseType === "forced_3") {
    return { poles: (q.options ?? []).map((o) => ({ key: o.key, pole: o.pole })) };
  }
  return { reverseScored: q.reverseScored ?? false };
}

// Stage 6: public-domain screening scales keep their own attribution;
// everything else self-written stays "本站自编".
const AUTHORIZATION: Record<string, string> = {
  bigfive: "IPIP 公开题库（public domain）",
  phq9: "PHQ-9 公开量表（Kroenke 等，2001）",
  gad7: "GAD-7 公开量表（Spitzer 等，2006）",
  pss: "PSS-10 公开量表（Cohen 等，1983）",
};
// Stage 4: each bank seeds its own versionCode (bank.version). A bank whose
// stem/scoring changed clones a new version (cognitive v2.0.1); the old
// PUBLISHED version is ARCHIVED (status only — its questions, scoring key
// and reports are never edited), so old reports are never silently re-scored.
const VERSION_CHANGELOG: Record<string, string> = {  cognitive:
    "V2.0 Stage 6: 题库 96 → 120 题（每维度 +3，难度分布 5/5/5）；试卷仍为 48/64/80 三卷，抽题逻辑未变（见 CHANGELOG_STAGE6.md）。",
  bigfive:
    "V2.0 Stage 5: 回填 IPIP-50 英文原文（enStem，源自 V1.2 _B5 注释）；中文译写与评分键未变（见 CHANGELOG_STAGE5.md）。",
  mbti:
    "V2.0 Stage 6: 更名「MBTI 16 型偏好探索」（原名不含 MBTI，搜索不到）；题库 36 → 48 题（四维度各 +3）；评分规则未变（见 CHANGELOG_STAGE6.md）。",
  eq:
    "V2.0 Stage 6: 情境任务四分支各 +2 题（4 → 6），题库 34 → 42 题；三部分独立计分、不合总分的规则未变（见 CHANGELOG_STAGE6.md）。",
};

async function main() {
  console.log("MindScope seed: per-bank versions (cognitive v2.0.2, bigfive v2.0.1, mbti v2.0.1, eq v2.0.1, others v2.0.0)");
  for (const bank of ALL_BANKS) {
    const targetVersion = bank.version ?? "v2.0.0";
    const test = await db.test.upsert({
      where: { slug: bank.slug },
      update: {
        category: bank.category, name: bank.name, enName: bank.enName,
        typeLabel: bank.typeLabel, evidenceTier: bank.evidenceTier,
        ageMin: bank.ageMin, minutes: bank.minutes, level: bank.level,
        v12Category: bank.v12Category ?? null, isActive: true,
      },
      create: {
        slug: bank.slug, category: bank.category, name: bank.name, enName: bank.enName,
        typeLabel: bank.typeLabel, evidenceTier: bank.evidenceTier,
        ageMin: bank.ageMin, minutes: bank.minutes, level: bank.level,
        v12Category: bank.v12Category ?? null,
      },
    });

    let version = await db.testVersion.findUnique({
      where: { testId_versionCode: { testId: test.id, versionCode: targetVersion } },
      include: { sessions: { select: { id: true } } },
    });
    if (!version) {
      // Clone path: archive any older PUBLISHED version (status only — its
      // questions and scoring key are untouched) and create the new one.
      const older = await db.testVersion.findMany({
        where: { testId: test.id, status: "PUBLISHED" },
        select: { id: true, versionCode: true },
      });
      for (const o of older) {
        await db.testVersion.update({ where: { id: o.id }, data: { status: "ARCHIVED" } });
        console.log(`  ${bank.slug}: archived ${o.versionCode} (questions untouched)`);
      }
      version = await db.testVersion.create({
        data: {
          testId: test.id, versionCode: targetVersion, status: "PUBLISHED",
          scoringConfigJson: bank.scoringConfig as object,
          changelog:
            VERSION_CHANGELOG[bank.slug] ??
            "V2.0 Stage 1: migrated from V1.2 with section-2 defect fixes (see CHANGELOG_STAGE1.md).",
          publishedAt: new Date(),
        },
        include: { sessions: { select: { id: true } } },
      });
    } else if (version.sessions.length > 0 || version.status === "ARCHIVED") {
      // Immutability guard (Stage 5 fix): ANY version with sessions — and
      // any ARCHIVED version — is never edited in place. The old guard
      // only covered PUBLISHED-with-sessions, so a re-seed could resurrect
      // an archived version as PUBLISHED and then fail deleting its
      // questions (AnswerRecord FK) — found by the Stage 5 gate run.
      console.log(
        `  ${bank.slug}: ${targetVersion} status ${version.status} with ${version.sessions.length} session(s) — skipped, untouched`,
      );
      continue;
    } else {
      const answers = await db.answerRecord.count({
        where: { question: { testVersionId: version.id } },
      });
      if (answers > 0) {
        console.log(`  ${bank.slug}: ${targetVersion} has ${answers} answer record(s) — skipped, untouched`);
        continue;
      }
      await db.testVersion.update({
        where: { id: version.id },
        data: { scoringConfigJson: bank.scoringConfig as object, status: "PUBLISHED", publishedAt: new Date() },
      });
      await db.question.deleteMany({ where: { testVersionId: version.id } });
      await db.testDimension.deleteMany({ where: { testVersionId: version.id } });
    }

    const dimId: Record<string, string> = {};
    for (const d of bank.dimensions) {
      const row = await db.testDimension.create({
        data: {
          testVersionId: version.id, key: d.key, name: d.name,
          group: d.group ?? null, subConstructs: d.subConstructs as object,
          description: d.description, displayOrder: d.displayOrder,
        },
      });
      dimId[d.key] = row.id;
    }

    for (const q of bank.questions) {
      await db.question.create({
        data: {
          testVersionId: version.id,
          dimensionId: dimId[q.dimension] ?? null,
          questionCode: q.code,
          subDimension: q.subDimension ?? null,
          difficulty: q.difficulty ? DIFF[q.difficulty] : null,
          responseType: RTYPE[q.responseType],
          stem: q.stem,
          payloadJson: payloadFor(q) as Prisma.InputJsonValue,
          scoringKeyJson: scoringKeyFor(q) as Prisma.InputJsonValue,
          reverseScored: q.reverseScored ?? false,
          explanation: q.explanation,
          source: q.source,
          designBasis: q.designBasis ?? "",
          reviewStatus: REVIEW[q.reviewStatus],
        },
      });
    }

    const bp = BLUEPRINTS.find((b) => b.test === bank.slug);
    if (bp) {
      await db.psychometricEvidence.deleteMany({ where: { testVersionId: version.id } });
      await db.psychometricEvidence.create({
        data: {
          testVersionId: version.id,
          theoryBasis: bp.construct,
          sourceTraceable: true,
          researchBasis: bp.method,
          contentReview: bp.mapping,
          ageApplicability: bp.youth,
          reliability: bp.reliability,
          validity: bp.analysis,
          translationVerified: false,
          norms: "暂无经过验证的数据",
          authorization: AUTHORIZATION[bank.slug] ?? "本站自编",
          blueprintJson: bp as unknown as object,
          youthNotes: bp.youth,
        },
      });
    }
    console.log(`  ${bank.slug}: ${bank.questions.length} questions, ${bank.dimensions.length} dimensions`);
  }

  // References: delete + re-insert per version (idempotent on re-seed).
  for (const ref of REFERENCES) {
    for (const slug of ref.tests) {
      const test = await db.test.findUnique({ where: { slug } });
      if (!test) continue;
      const bank = ALL_BANKS.find((b) => b.slug === slug);
      const version = await db.testVersion.findUnique({
        where: {
          testId_versionCode: { testId: test.id, versionCode: bank?.version ?? "v2.0.0" },
        },
      });
      if (!version) continue;
      await db.researchReference.deleteMany({
        where: { testVersionId: version.id, title: ref.title },
      });
      await db.researchReference.create({
        data: {
          testVersionId: version.id, title: ref.title, authors: ref.authors,
          year: ref.year ?? null, doi: ref.link.startsWith("https://doi.org/") ? ref.link : null,
          url: ref.link, sample: "", ageRange: "", conclusion: ref.note, scope: "",
        },
      });
    }
  }

  const counts = await Promise.all([
    db.test.count(), db.testVersion.count(), db.testDimension.count(),
    db.question.count(), db.psychometricEvidence.count(), db.researchReference.count(),
  ]);
  console.log(`Seed done: tests=${counts[0]} versions=${counts[1]} dimensions=${counts[2]} questions=${counts[3]} evidence=${counts[4]} references=${counts[5]}`);
}

main()
  .catch((e) => { console.error("Seed failed:", e); process.exit(1); })
  .finally(async () => { await db.$disconnect(); });
