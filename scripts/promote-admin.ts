// MindScope V2.0 — promote an existing user to ADMIN (Stage 5).
// Usage:  npx tsx scripts/promote-admin.ts <email>
// Security: this is a server-side CLI only. There is NO default admin
// password and NO way to self-register as admin from the web UI —
// registration always creates Role USER (see src/lib/auth-actions.ts).
// Run it once after creating the first account, then keep it out of
// any public deployment path.
import { PrismaClient } from "@prisma/client";

async function main() {
  const email = process.argv[2];
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("用法：npx tsx scripts/promote-admin.ts <email>");
    process.exit(2);
  }
  const db = new PrismaClient();
  try {
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      console.error(`未找到用户：${email}（请先在 /account/register 注册该邮箱）`);
      process.exit(1);
    }
    if (user.role === "ADMIN") {
      console.log(`${email} 已经是管理员，无需重复提权。`);
      return;
    }
    await db.user.update({ where: { email }, data: { role: "ADMIN" } });
    await db.adminAuditLog.create({
      data: { actorId: user.id, action: "ADMIN_PROMOTE", entityType: "User", entityId: user.id, summary: `提权为管理员：${email}` },
    });
    console.log(`已将 ${email} 提权为管理员。`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
