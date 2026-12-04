import Link from "next/link";
import { listTests } from "@/lib/bank";
import { SECTIONS, FEATURED_SLUGS, sectionIndex, sectionOrder } from "@/lib/sections";

// The test list comes straight from Prisma (published versions, bank
// totals). It must NOT be frozen at build time: after Stage 5 publishes
// a new version, the home page has to show it without a rebuild.
export const dynamic = "force-dynamic";

export default async function Home() {
  const tests = await listTests();
  const totalBank = tests.reduce((a, t) => a + t.bankTotal, 0);
  const bySlug = new Map(tests.map((t) => [t.slug, t]));
  const featured = FEATURED_SLUGS.map((s) => bySlug.get(s)).filter(
    (t): t is NonNullable<typeof t> => !!t,
  );
  const sorted = [...tests].sort(
    (a, b) =>
      sectionIndex(a.category) - sectionIndex(b.category) ||
      sectionOrder(a.slug) - sectionOrder(b.slug),
  );

  return (
    <div className="fade-in">
      <section className="card" style={{ padding: "28px 24px" }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--navy)", margin: 0 }}>
          MindScope · 心智视界
        </h1>
        <p style={{ fontSize: 16, lineHeight: 1.8, marginTop: 12 }}>
          {tests.length} 套测评，{totalBank} 道题，分成思维与认知、人格与兴趣、情绪与状态
          三大板块，全部匿名作答、无需登录。计分是确定性的：同一份作答在任何时候算出同一份结果；
          没有常模的测评不展示百分位与 IQ，没有验证数据的信效度一律如实标注，不编造。
          筛查类测评只做提示，不是诊断。
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          <Link className="btn btn-primary" href="/tests">
            进入测试中心
          </Link>
          <Link className="btn" href="/evidence">
            查看科学依据
          </Link>
        </div>
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="home-featured" style={{ marginTop: 24 }}>
          <h2 id="home-featured" style={{ fontSize: 19, fontWeight: 700 }}>
            热门推荐
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 14,
              marginTop: 12,
            }}
          >
            {featured.map((t) => (
              <article key={t.slug} className="card" style={{ padding: 16 }}>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span className="badge badge-violet">热门</span>
                  <span className="badge">{t.category}</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: "10px 0 4px" }}>
                  <Link href={`/tests/${t.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                    {t.name}
                  </Link>
                </h3>
                <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                  {t.enName}
                </p>
                <p style={{ fontSize: 13.5, lineHeight: 1.7, margin: "8px 0 0" }}>
                  题库 {t.bankTotal} 题 · 约 {t.minutes} 分钟 · {t.ageMin} 岁以上
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {SECTIONS.map((section) => {
        const items = sorted.filter((t) => t.category === section.name);
        if (items.length === 0) return null;
        return (
          <section key={section.name} aria-labelledby={`home-${section.name}`} style={{ marginTop: 28 }}>
            <h2 id={`home-${section.name}`} style={{ fontSize: 19, fontWeight: 700 }}>
              {section.name}
            </h2>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.7, margin: "4px 0 0" }}>
              {section.tagline}
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: 14,
                marginTop: 12,
              }}
            >
              {items.map((t) => (
                <article key={t.slug} className="card" style={{ padding: 16 }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <span className="badge">{t.category}</span>
                    <span className="badge badge-violet">{t.evidenceTier.split("·")[0]}</span>
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, margin: "10px 0 4px" }}>
                    <Link href={`/tests/${t.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                      {t.name}
                    </Link>
                  </h3>
                  <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                    {t.enName}
                  </p>
                  <p style={{ fontSize: 13.5, lineHeight: 1.7, margin: "8px 0 0" }}>
                    题库 {t.bankTotal} 题 · 单次{" "}
                    {typeof t.perSitting === "number"
                      ? `${t.perSitting} 题`
                      : "48 / 64 / 80 题（自选试卷）"}
                    {" · "}约 {t.minutes} 分钟 · {t.ageMin} 岁以上
                  </p>
                </article>
              ))}
            </div>
          </section>
        );
      })}

      <section className="card-muted" style={{ marginTop: 24, padding: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>先了解再作答</h2>
        <p style={{ fontSize: 14, lineHeight: 1.8, margin: "8px 0 0" }}>
          每套测评都有独立的科学依据页：理论来源、构念蓝图、内容审查、适用年龄、信度、效度与常模状态，
          以及实时样本量（样本不足 30 人时不展示任何统计值）。测评中途可以离开，回来后从断点继续；
          访客会话在 24 小时无活动后清理。
        </p>
      </section>
    </div>
  );
}
