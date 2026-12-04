// MindScope V2.0 — admin dashboard (Stage 5): counts + per-version
// sample-size lock. N < 30 shows the lock message only — no statistics
// are computed or displayed for an untested version.
import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [tests, versions, users, sessions, contributions] = await Promise.all([
    db.test.count(),
    db.testVersion.count(),
    db.user.count(),
    db.assessmentSession.count(),
    db.researchContribution.count(),
  ]);
  const perVersion = await db.testVersion.findMany({
    orderBy: [{ test: { slug: "asc" } }, { versionCode: "desc" }],
    select: {
      id: true,
      versionCode: true,
      status: true,
      test: { select: { slug: true, name: true } },
      _count: { select: { sessions: true, contributions: true } },
    },
  });
  return (
    <main>
      <h1>管理后台 · 总览</h1>
      <p className="muted">样本统计按版本锁定：N &lt; 30 的版本不计算、不展示任何题目统计值。</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "16px 0" }}>
        {[
          ["测评", tests],
          ["版本", versions],
          ["注册用户", users],
          ["作答会话", sessions],
          ["脱敏研究贡献", contributions],
        ].map(([label, n]) => (
          <div key={label as string} className="card" style={{ padding: 16, minWidth: 120 }}>
            <div style={{ fontSize: 26, fontWeight: 800 }}>{n as number}</div>
            <div className="muted" style={{ fontSize: 13 }}>{label as string}</div>
          </div>
        ))}
      </div>
      <h2>各版本样本与统计状态</h2>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
            <th style={{ padding: "8px 6px" }}>测评</th>
            <th style={{ padding: "8px 6px" }}>版本</th>
            <th style={{ padding: "8px 6px" }}>状态</th>
            <th style={{ padding: "8px 6px" }}>作答</th>
            <th style={{ padding: "8px 6px" }}>研究样本 N</th>
            <th style={{ padding: "8px 6px" }}>统计</th>
          </tr>
        </thead>
        <tbody>
          {perVersion.map((v) => (
            <tr key={v.id} style={{ borderBottom: "1px solid var(--line)" }}>
              <td style={{ padding: "8px 6px" }}>{v.test.name}</td>
              <td style={{ padding: "8px 6px" }}>{v.versionCode}</td>
              <td style={{ padding: "8px 6px" }}>{v.status}</td>
              <td style={{ padding: "8px 6px" }}>{v._count.sessions}</td>
              <td style={{ padding: "8px 6px" }}>{v._count.contributions}</td>
              <td style={{ padding: "8px 6px" }}>
                {v._count.contributions < 30 ? (
                  <span>未测试 / 实测样本不足（当前 N={v._count.contributions}，需 N &gt;= 30）</span>
                ) : (
                  <Link href={`/admin/stats/${v.id}`}>查看题目分析</Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
