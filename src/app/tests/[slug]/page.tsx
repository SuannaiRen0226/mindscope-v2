// MindScope V2.0 — test detail (Stage 3): form selection for cognitive
// (48/64/80), unfinished-session second confirmation, evidence summary.
// Client island (TestDetailClient) owns the start flow; this server
// component only loads data and the guest's unfinished session, if any.
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import { db } from "@/lib/db";
import { loadBank } from "@/lib/bank";
import { guestIdFromCookies } from "@/lib/guest";
import TestDetailClient from "@/components/TestDetailClient";

const FORM_LABELS: Record<string, { name: string; desc: string }> = {
  "COG-CLASSIC-48": { name: "经典 48 题", desc: "固定卷，每维度 6 题，适合第一次体验" },
  "COG-FORM-64": { name: "标准 64 题", desc: "每维度 8 题，难度配平，默认推荐" },
  "COG-FORM-80": { name: "进阶 80 题", desc: "每维度 10 题，题目更多、更全面" },
};

export default async function TestDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bank = await loadBank(slug);
  if (!bank) notFound();
  const version = await db.testVersion.findFirst({
    where: { test: { slug }, status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: { evidence: { take: 1 }, references: true },
  });
  const ev = version?.evidence[0];

  // Unfinished session for this test (same guest, same test).
  const jar = await cookies();
  const guestId = await guestIdFromCookies(jar);
  let unfinished: { id: string; formCode: string; updatedAt: string } | null = null;
  if (guestId) {
    const s = await db.assessmentSession.findFirst({
      where: {
        guestSessionId: guestId,
        status: "IN_PROGRESS",
        testVersion: { test: { slug } },
      },
      orderBy: { updatedAt: "desc" },
      select: { id: true, formCode: true, updatedAt: true },
    });
    if (s) unfinished = { id: s.id, formCode: s.formCode, updatedAt: s.updatedAt.toISOString() };
  }

  return (
    <div className="fade-in">
      <p style={{ margin: "0 0 8px" }}>
        <Link href="/tests" style={{ color: "var(--accent)" }}>
          ← 测试中心
        </Link>
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <span className="badge">{bank.category}</span>
        <span className="badge badge-violet">{bank.evidenceTier}</span>
        <span className="badge">版本 {bank.version}</span>
      </div>
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: "10px 0 4px" }}>{bank.name}</h1>
      <p className="muted" style={{ margin: 0 }}>
        {bank.enName} · {bank.typeLabel}
      </p>
      <p style={{ lineHeight: 1.8, marginTop: 12 }}>
        题库 {bank.questions.length} 题 · 约 {bank.minutes} 分钟 · {bank.ageMin} 岁以上 ·
        {bank.slug === "cognitive" ? "单次 48 / 64 / 80 题（自选试卷）" : `单次 ${bank.questions.length} 题`}
      </p>

      {unfinished && (
        <section className="card-muted" style={{ padding: 14, marginTop: 14 }} aria-label="未完成会话">
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>
            你有一次未完成的作答（试卷 {FORM_LABELS[unfinished.formCode]?.name ?? unfinished.formCode}，
            上次活动 {new Date(unfinished.updatedAt).toLocaleString("zh-CN")}）。可以继续作答，
            也可以另开一次新的测评。
          </p>
          <div style={{ marginTop: 10 }}>
            <Link className="btn btn-primary" href={`/quiz/${unfinished.id}`}>
              继续未完成的作答
            </Link>
          </div>
        </section>
      )}

      <TestDetailClient
        slug={bank.slug}
        testName={bank.name}
        forms={bank.slug === "cognitive" ? FORM_LABELS : null}
        unfinished={unfinished}
      />

      <section aria-labelledby="detail-dims" style={{ marginTop: 24 }}>
        <h2 id="detail-dims" style={{ fontSize: 18, fontWeight: 700 }}>
          测评维度
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12, marginTop: 10 }}>
          {bank.dimensions.map((d) => (
            <article key={d.key} className="card" style={{ padding: 14 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>
                {d.name}
                {d.group ? <span className="muted" style={{ fontWeight: 400, fontSize: 12 }}> · {d.group}</span> : null}
              </h3>
              <p className="muted" style={{ fontSize: 13, lineHeight: 1.7, margin: "6px 0 0" }}>{d.description}</p>
              <p style={{ fontSize: 13, margin: "6px 0 0" }}>
                题库 {bank.questions.filter((q) => q.dimension === d.key).length} 题
                {d.subConstructs.length > 0 ? ` · 子构念：${d.subConstructs.join("、")}` : ""}
              </p>
            </article>
          ))}
        </div>
      </section>

      {ev && (
        <section aria-labelledby="detail-evidence" style={{ marginTop: 24 }}>
          <h2 id="detail-evidence" style={{ fontSize: 18, fontWeight: 700 }}>
            科学依据（摘要）
          </h2>
          <div className="card" style={{ padding: 16, marginTop: 10 }}>
            <dl style={{ margin: 0, display: "grid", gap: 10, fontSize: 14, lineHeight: 1.7 }}>
              <div><dt style={{ fontWeight: 700 }}>理论依据</dt><dd style={{ margin: 0 }}>{ev.theoryBasis}</dd></div>
              <div><dt style={{ fontWeight: 700 }}>研究基础</dt><dd style={{ margin: 0 }}>{ev.researchBasis || "暂无经过验证的数据"}</dd></div>
              <div><dt style={{ fontWeight: 700 }}>信度</dt><dd style={{ margin: 0 }}>{ev.reliability}</dd></div>
              <div><dt style={{ fontWeight: 700 }}>效度</dt><dd style={{ margin: 0 }}>{ev.validity}</dd></div>
              <div><dt style={{ fontWeight: 700 }}>常模</dt><dd style={{ margin: 0 }}>{ev.norms}</dd></div>
              <div><dt style={{ fontWeight: 700 }}>授权 / 来源</dt><dd style={{ margin: 0 }}>{ev.authorization || "本站自编"}</dd></div>
            </dl>
            <p style={{ marginTop: 14 }}>
              <Link href="/evidence" style={{ color: "var(--accent)" }}>
                查看完整科学依据、构念蓝图与参考文献 →
              </Link>
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
