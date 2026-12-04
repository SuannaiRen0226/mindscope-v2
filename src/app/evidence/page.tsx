// MindScope V2.0 — science / evidence page (Stage 3).
// Per test: the 7 evidence items (theory, research basis, content
// review, age applicability, reliability, validity, norms), the
// construct blueprint, references, and the LIVE sample size from
// /api/stats logic (N < 30 shows "未测试 / 实测样本不足" and NO
// statistical values — never a fabricated number).
import Link from "next/link";
import { db } from "@/lib/db";
import { listTests } from "@/lib/bank";
import { statsForTest } from "@/lib/stats-service";

// Evidence + live sample sizes come straight from Prisma. They must NOT
// be frozen at build time: as real submissions accumulate (and after
// Stage 5 publishes new versions), this page has to reflect the live
// database on every request.
export const dynamic = "force-dynamic";

const EVIDENCE_LABELS: [string, string][] = [
  ["theoryBasis", "理论依据"],
  ["researchBasis", "研究基础"],
  ["contentReview", "内容审查"],
  ["ageApplicability", "适用年龄"],
  ["reliability", "信度"],
  ["validity", "效度"],
  ["norms", "常模"],
];

export default async function EvidencePage() {
  const tests = await listTests();
  const details = await Promise.all(
    tests.map(async (t) => {
      const version = await db.testVersion.findFirst({
        where: { test: { slug: t.slug }, status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        include: { evidence: { take: 1 }, references: { orderBy: { year: "desc" } } },
      });
      const stats = await statsForTest(t.slug);
      return { test: t, evidence: version?.evidence[0] ?? null, references: version?.references ?? [], stats };
    }),
  );

  return (
    <div className="fade-in">
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: "4px 0 4px" }}>科学依据</h1>
      <p style={{ fontSize: 14, lineHeight: 1.8, margin: "0 0 16px" }}>
        每套测评的 7 项证据、构念蓝图、参考文献与实时样本量。规则：未测试的字段写
        「暂无经过验证的数据」；实测样本不足 30 人时，不计算、不展示任何统计值。
      </p>

      {details.map(({ test, evidence, references, stats }) => {
        const bp = (evidence?.blueprintJson ?? null) as Record<string, string> | null;
        return (
          <section key={test.slug} className="card" style={{ padding: 18, marginBottom: 16 }} aria-labelledby={`ev-${test.slug}`}>
            <h2 id={`ev-${test.slug}`} style={{ fontSize: 18, fontWeight: 700, margin: "0 0 4px" }}>
              <Link href={`/tests/${test.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                {test.name}
              </Link>
            </h2>
            <p className="muted" style={{ fontSize: 13, margin: "0 0 12px" }}>
              {test.enName} · {test.evidenceTier} · 版本 {test.version}
            </p>

            <p style={{ fontSize: 14, margin: "0 0 12px" }}>
              <strong>实时样本量：</strong>
              {stats === null
                ? "—"
                : stats.status === "INSUFFICIENT_SAMPLE"
                  ? `${stats.note}（N=${stats.n}）`
                  : `N=${stats.n}（已满 ${stats.minN} 人，展示当前平台样本的初步探索统计）`}
            </p>

            {evidence ? (
              <dl style={{ margin: 0, display: "grid", gap: 10, fontSize: 14, lineHeight: 1.7 }}>
                {EVIDENCE_LABELS.map(([key, label]) => (
                  <div key={key}>
                    <dt style={{ fontWeight: 700 }}>{label}</dt>
                    <dd style={{ margin: 0 }}>{String((evidence as unknown as Record<string, unknown>)[key] ?? "暂无经过验证的数据")}</dd>
                  </div>
                ))}
                <div>
                  <dt style={{ fontWeight: 700 }}>授权 / 来源</dt>
                  <dd style={{ margin: 0 }}>{evidence.authorization || "本站自编"}</dd>
                </div>
                <div>
                  <dt style={{ fontWeight: 700 }}>翻译验证</dt>
                  <dd style={{ margin: 0 }}>{evidence.translationVerified ? "已验证" : "未验证（中文译写未经过翻译—回译与跨文化等值性验证）"}</dd>
                </div>
              </dl>
            ) : (
              <p className="muted">暂无证据记录。</p>
            )}

            {bp && (
              <div style={{ marginTop: 14 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 6px" }}>构念蓝图</h3>
                <dl style={{ margin: 0, display: "grid", gap: 8, fontSize: 13.5, lineHeight: 1.7 }}>
                  {[
                    ["构念", bp.construct],
                    ["子构念", bp.sub],
                    ["测量方法", bp.method],
                    ["题项映射", bp.mapping],
                    ["计分", bp.scoring],
                    ["预期结果", bp.expected],
                    ["禁止推断", bp.forbidden],
                    ["分析方法", bp.analysis],
                    ["信度说明", bp.reliability],
                    ["青少年注意事项", bp.youth],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt style={{ fontWeight: 700, display: "inline" }}>{k}：</dt>
                      <dd style={{ display: "inline", margin: 0 }}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {references.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 6px" }}>参考文献</h3>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.8 }}>
                  {references.map((r) => (
                    <li key={r.id}>
                      {r.authors}（{r.year ?? "年份未知"}）.{r.title}.
                      {r.url ? (
                        <>
                          {" "}
                          <a href={r.url} target="_blank" rel="noreferrer" style={{ color: "var(--accent)" }}>
                            原文链接
                          </a>
                        </>
                      ) : null}
                      {r.conclusion ? <span className="muted"> — {r.conclusion}</span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
