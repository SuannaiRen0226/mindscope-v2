// MindScope V2.0 — delete an abandoned draft assessment session (E2E cleanup).
// Only deletes sessions that never submitted (no AssessmentResult); refuses
// anything already scored, so test cleanup can never erase a real result.
// Usage: npx tsx scripts/delete-session.ts <sessionId>
import { PrismaClient } from "@prisma/client";

async function main() {
  const id = process.argv[2];
  if (!id) {
    console.error("用法：npx tsx scripts/delete-session.ts <sessionId>");
    process.exit(2);
  }
  const db = new PrismaClient();
  try {
    const session = await db.assessmentSession.findUnique({
      where: { id },
      select: { id: true, status: true, result: { select: { id: true } } },
    });
    if (!session) {
      console.log(`会话不存在（可能已清理）：${id}`);
      return;
    }
    if (session.result) {
      console.error(`拒绝删除：会话 ${id} 已交卷产生结果，测试清理不得删除已评分记录。`);
      process.exit(1);
    }
    // AnswerRecord rows cascade from the session (onDelete: Cascade).
    await db.assessmentSession.delete({ where: { id } });
    console.log(`已删除未交卷草稿会话：${id}`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
