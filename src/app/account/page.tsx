// MindScope V2.0 — personal centre (Stage 4).
// Logged-in users: history, longitudinal raw-score comparison, consent
// management, account deletion. Guests: age-band + consent management
// and a login/register prompt. Guest sessions/results are claimed into
// the account idempotently on load.
import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { claimGuestToUser, currentOwner, latestConsent } from "@/lib/account";
import AccountClient from "@/components/AccountClient";

export default async function AccountPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;
  const owner = await currentOwner();
  let claimed = { sessions: 0, results: 0 };
  if (userId) claimed = await claimGuestToUser(userId);

  const user = userId
    ? await db.user.findUnique({ where: { id: userId }, select: { email: true, ageBand: true, createdAt: true } })
    : null;

  const consents = {
    PERSONAL_STORAGE: await latestConsent(owner, "PERSONAL_STORAGE"),
    DEIDENTIFIED_RESEARCH: await latestConsent(owner, "DEIDENTIFIED_RESEARCH"),
  };

  return (
    <div className="fade-in">
      <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>个人中心</h1>
      <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7, margin: "0 0 16px" }}>
        {user
          ? `已登录：${user.email ?? "（无邮箱）"} · 注册于 ${new Date(user.createdAt).toLocaleDateString("zh-CN")}${
              claimed.results > 0 ? ` · 本次已将 ${claimed.results} 条访客记录并入账号` : ""
            }`
          : "当前为匿名访客。你可以在此设置年龄段与同意选项；登录后可查看历史报告与纵向对比。"}
      </p>
      {!user && (
        <p style={{ margin: "0 0 16px" }}>
          <Link className="btn btn-primary" href="/account/login">
            登录
          </Link>{" "}
          <Link className="btn" href="/account/register">
            注册
          </Link>
        </p>
      )}
      <AccountClient
        loggedIn={Boolean(user)}
        email={user?.email ?? null}
        initialAgeBand={owner.ageBand ?? "NOT_PROVIDED"}
        initialConsents={consents}
      />
    </div>
  );
}
