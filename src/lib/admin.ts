// MindScope V2.0 — admin guard, CSRF check, audit + immutable version
// flow (Stage 5). Server-only: every /admin page and /api/admin route
// must go through requireAdmin / requireAdminApi — the UI never hides a
// button as the only protection, and non-admin API calls get a 403.
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { lintBanks } from "@/psychometrics/linter";
import type { BankTest } from "@/psychometrics/types";
import { loadBankByVersionId } from "@/lib/bank";

import { nextVersionCode } from "@/lib/admin-pure";
export { nextVersionCode, checkCsrf } from "@/lib/admin-pure";

export class AdminAuthError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Session user with the ADMIN role, or throw 401 (not logged in) / 403. */
export async function requireAdmin(): Promise<{ id: string; email: string | null }> {
  const session = await auth();
  const user = session?.user as { id?: string; email?: string | null; role?: string } | undefined;
  if (!user?.id) throw new AdminAuthError(401, "未登录");
  if (user.role !== "ADMIN") throw new AdminAuthError(403, "需要管理员权限");
  return { id: user.id, email: user.email ?? null };
}

/** Route-handler variant: returns a JSON error response instead of throwing. */
export async function requireAdminApi(): Promise<
  { ok: true; admin: { id: string; email: string | null } } | { ok: false; response: NextResponse }
> {
  try {
    const admin = await requireAdmin();
    return { ok: true, admin };
  } catch (e) {
    if (e instanceof AdminAuthError) {
      return { ok: false, response: NextResponse.json({ error: e.message }, { status: e.status }) };
    }
    throw e;
  }
}

export function csrfForbidden(): NextResponse {
  return NextResponse.json({ error: "CSRF 校验失败：Origin 与本站不一致" }, { status: 403 });
}

/** Write one audit row. Never logs answers, scores or report text. */
export async function audit(
  actorId: string | null,
  action: string,
  entityType: string,
  entityId: string,
  summary: string,
): Promise<void> {
  await db.adminAuditLog.create({ data: { actorId, action, entityType, entityId, summary } });
}

/**
 * Immutability rule (spec §2): a PUBLISHED version that already has any
 * AssessmentSession must never be edited in place. Returns the reason
 * when blocked, null when in-place editing is allowed.
 */
export async function inPlaceEditBlockReason(versionId: string): Promise<string | null> {
  const v = await db.testVersion.findUnique({
    where: { id: versionId },
    select: { status: true, _count: { select: { sessions: true } } },
  });
  if (!v) return "版本不存在";
  if (v.status === "PUBLISHED" && v._count.sessions > 0) {
    return "该版本已发布且已有作答记录，不可原地修改；请先克隆为新草稿版本。";
  }
  if (v.status === "ARCHIVED") return "已归档版本不可修改；请克隆为新草稿版本。";
  return null;
}

/**
 * Clone a version into a new DRAFT version (dimensions, questions,
 * evidence, references copied verbatim; no sessions/results copied).
 * The source version is untouched.
 */
export async function cloneVersion(sourceId: string, actorId: string) {
  const source = await db.testVersion.findUnique({
    where: { id: sourceId },
    include: {
      test: true,
      dimensions: true,
      questions: true,
      evidence: true,
      references: true,
    },
  });
  if (!source) throw new Error("源版本不存在");
  const code = nextVersionCode(source.versionCode);
  const existing = await db.testVersion.findUnique({
    where: { testId_versionCode: { testId: source.testId, versionCode: code } },
  });
  if (existing) throw new Error(`目标版本号 ${code} 已存在，请先处理冲突`);
  const created = await db.$transaction(async (tx) => {
    const v = await tx.testVersion.create({
      data: {
        testId: source.testId,
        versionCode: code,
        status: "DRAFT",
        scoringConfigJson: source.scoringConfigJson as object,
        changelog: `由 ${source.versionCode} 克隆的草稿（Stage 5 管理后台）；发布前需通过 linter 质检。`,
      },
    });
    const dimIdByOld = new Map<string, string>();
    for (const d of source.dimensions) {
      const nd = await tx.testDimension.create({
        data: {
          testVersionId: v.id,
          key: d.key,
          name: d.name,
          group: d.group,
          subConstructs: d.subConstructs as object,
          description: d.description,
          displayOrder: d.displayOrder,
        },
      });
      dimIdByOld.set(d.id, nd.id);
    }
    for (const q of source.questions) {
      await tx.question.create({
        data: {
          testVersionId: v.id,
          dimensionId: q.dimensionId ? (dimIdByOld.get(q.dimensionId) ?? null) : null,
          questionCode: q.questionCode,
          subDimension: q.subDimension,
          difficulty: q.difficulty,
          responseType: q.responseType,
          stem: q.stem,
          payloadJson: q.payloadJson as object,
          scoringKeyJson: q.scoringKeyJson as object,
          reverseScored: q.reverseScored,
          explanation: q.explanation,
          source: q.source,
          designBasis: q.designBasis,
          reviewStatus: q.reviewStatus,
        },
      });
    }
    for (const e of source.evidence) {
      await tx.psychometricEvidence.create({
        data: {
          testVersionId: v.id,
          theoryBasis: e.theoryBasis,
          sourceTraceable: e.sourceTraceable,
          researchBasis: e.researchBasis,
          contentReview: e.contentReview,
          ageApplicability: e.ageApplicability,
          reliability: e.reliability,
          validity: e.validity,
          translationVerified: e.translationVerified,
          norms: e.norms,
          authorization: e.authorization,
          blueprintJson: e.blueprintJson as object,
          youthNotes: e.youthNotes,
        },
      });
    }
    for (const r of source.references) {
      await tx.researchReference.create({
        data: {
          testVersionId: v.id,
          title: r.title,
          authors: r.authors,
          year: r.year,
          doi: r.doi,
          url: r.url,
          sample: r.sample,
          ageRange: r.ageRange,
          conclusion: r.conclusion,
          scope: r.scope,
        },
      });
    }
    return v;
  });
  await audit(actorId, "VERSION_CLONE", "TestVersion", created.id, `${source.test.slug} ${source.versionCode} -> ${code}（草稿）`);
  return created;
}

/**
 * Publish a DRAFT version: run the Stage 1 linter over the version's bank
 * shape first (any error blocks publishing); then archive the currently
 * PUBLISHED version of the same test and publish this one. History
 * reports keep pointing at the archived version and are never re-scored.
 */
export async function publishVersion(versionId: string, actorId: string) {
  const bank: BankTest | null = await loadBankByVersionId(versionId);
  if (!bank) throw new Error("版本不存在或题库为空");
  const report = lintBanks([bank]);
  if (report.errors.length > 0) {
    const first = report.errors[0];
    throw new Error(`linter 质检未通过（${report.errors.length} 个错误），禁止发布：${first?.message ?? ""}`);
  }
  const version = await db.testVersion.findUnique({ where: { id: versionId }, select: { testId: true, versionCode: true, status: true } });
  if (!version) throw new Error("版本不存在");
  if (version.status !== "DRAFT") throw new Error(`只有草稿版本可以发布，当前状态为 ${version.status}`);
  const published = await db.$transaction(async (tx) => {
    const current = await tx.testVersion.findMany({
      where: { testId: version.testId, status: "PUBLISHED" },
      select: { id: true, versionCode: true },
    });
    for (const c of current) {
      await tx.testVersion.update({ where: { id: c.id }, data: { status: "ARCHIVED" } });
    }
    return tx.testVersion.update({
      where: { id: versionId },
      data: { status: "PUBLISHED", publishedAt: new Date() },
    });
  });
  await audit(actorId, "VERSION_PUBLISH", "TestVersion", versionId, `发布 ${version.versionCode}，旧已发布版本已归档；linter ${report.errors.length} 错误 / ${report.warnings.length} 警告`);
  return published;
}
