// MindScope V2.0 — one-off cleanup (post-Stage 5, pre-deployment).
// Removes the E2E draft-edit trace from the PUBLISHED bigfive version via
// the legal immutable flow: clone v2.0.9 -> edit the DRAFT's BIG5-001
// explanation back to the seeded original -> publish (linter QC) ->
// v2.0.9 archived. The published version is NEVER edited in place.
// Idempotent: exits 0 without changes if the published version is
// already clean. Usage: npx tsx scripts/cleanup-bigfive-v209.ts
import { PrismaClient } from "@prisma/client";
import { cloneVersion, publishVersion } from "../src/lib/admin";

const ORIGINAL_EXPLANATION =
  "IPIP Big-Five Factor Markers 50-item 官方评分键；反向题按 6 - v 计分。";

async function main() {
  const db = new PrismaClient();
  try {
    const test = await db.test.findUnique({ where: { slug: "bigfive" } });
    if (!test) throw new Error("bigfive 测评不存在");
    const published = await db.testVersion.findFirst({
      where: { testId: test.id, status: "PUBLISHED" },
      include: { questions: { where: { questionCode: "BIG5-001" } } },
    });
    if (!published) throw new Error("bigfive 没有已发布版本");
    const q = published.questions[0];
    if (!q) throw new Error("BIG5-001 不在已发布版本中");
    console.log(`当前已发布版本：${published.versionCode}，BIG5-001 解析：${q.explanation}`);
    if (q.explanation === ORIGINAL_EXPLANATION) {
      console.log("已发布版本干净，无 E2E 草稿编辑残留，无需处理。");
      return;
    }
    const admin = await db.user.findFirst({ where: { role: "ADMIN" }, orderBy: { createdAt: "asc" } });
    if (!admin) throw new Error("没有管理员账号，无法写入审计记录");
    const draft = await cloneVersion(published.id, admin.id);
    console.log(`已克隆草稿：${draft.versionCode}`);
    const draftQ = await db.question.findUnique({
      where: { testVersionId_questionCode: { testVersionId: draft.id, questionCode: "BIG5-001" } },
    });
    if (!draftQ) throw new Error("草稿中找不到 BIG5-001");
    await db.question.update({ where: { id: draftQ.id }, data: { explanation: ORIGINAL_EXPLANATION } });
    await db.adminAuditLog.create({
      data: {
        actorId: admin.id,
        action: "QUESTION_UPDATE",
        entityType: "Question",
        entityId: draftQ.id,
        summary: "清理 E2E 草稿编辑残留：BIG5-001 解析恢复为种子原文（部署前收尾）",
      },
    });
    await db.testVersion.update({
      where: { id: draft.id },
      data: { changelog: `${draft.changelog} 部署前收尾：BIG5-001 解析恢复为种子原文，清除 E2E 草稿编辑痕迹。` },
    });
    const released = await publishVersion(draft.id, admin.id);
    console.log(`已发布：${released.versionCode}，旧版本 ${published.versionCode} 已归档。`);
    const now = await db.testVersion.findFirst({
      where: { testId: test.id, status: "PUBLISHED" },
      include: { questions: { where: { questionCode: "BIG5-001" } } },
    });
    const old = await db.testVersion.findUnique({ where: { id: published.id }, select: { status: true } });
    const count = await db.question.count({ where: { testVersionId: now?.id } });
    console.log(
      JSON.stringify(
        { published: now?.versionCode, explanation: now?.questions[0]?.explanation, questions: count, oldStatus: old?.status },
        null,
        2,
      ),
    );
    if (now?.questions[0]?.explanation !== ORIGINAL_EXPLANATION) {
      throw new Error("校验失败：新发布版本的解析仍不是原文");
    }
    console.log("校验通过：已发布版本干净。");
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
