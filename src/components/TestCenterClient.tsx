// MindScope V2.0 — test centre (Stage 6): three sections replace the
// six combinable filters — search, section tabs, favorites only.
// Favorites live in localStorage only (anonymous, no account).
// Each card distinguishes bank total from per-sitting count.
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SECTIONS, sectionIndex, sectionOrder } from "@/lib/sections";

interface TestMeta {
  slug: string;
  category: string;
  name: string;
  enName: string;
  typeLabel: string;
  evidenceTier: string;
  ageMin: number;
  minutes: number;
  level: string;
  version: string;
  bankTotal: number;
  perSitting: number | Record<string, number>;
}

const FAV_KEY = "ms-favorites";
const LEVEL_LABEL: Record<string, string> = { basic: "入门", standard: "标准", advanced: "进阶" };

function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export default function TestCenterClient() {
  const [tests, setTests] = useState<TestMeta[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [section, setSection] = useState("全部");
  const [favOnly, setFavOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(loadFavorites());
    fetch("/api/tests")
      .then((r) => {
        if (!r.ok) throw new Error(`加载失败（${r.status}）`);
        return r.json();
      })
      .then((d) => setTests(d.tests as TestMeta[]))
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  const toggleFav = (slug: string) => {
    setFavorites((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      localStorage.setItem(FAV_KEY, JSON.stringify(next));
      return next;
    });
  };

  const cogBank = tests.find((t) => t.slug === "cognitive")?.bankTotal;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tests
      .filter((t) => {
        if (q && !(t.name + t.enName + t.category + t.typeLabel).toLowerCase().includes(q)) return false;
        if (section !== "全部" && t.category !== section) return false;
        if (favOnly && !favorites.includes(t.slug)) return false;
        return true;
      })
      .sort(
        (a, b) =>
          sectionIndex(a.category) - sectionIndex(b.category) ||
          sectionOrder(a.slug) - sectionOrder(b.slug),
      );
  }, [tests, query, section, favOnly, favorites]);

  const grouped = useMemo(() => {
    const out: { name: string; tagline: string; items: TestMeta[] }[] = [];
    for (const s of SECTIONS) {
      const items = filtered.filter((t) => t.category === s.name);
      if (items.length > 0) out.push({ name: s.name, tagline: s.tagline, items });
    }
    return out;
  }, [filtered]);

  return (
    <div className="fade-in">
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: "4px 0 4px" }}>测试中心</h1>
      <p className="muted" style={{ fontSize: 14, margin: "0 0 16px", lineHeight: 1.7 }}>
        {tests.length} 套测评，分三大板块
        {cogBank ? ` · 认知测评题库 ${cogBank} 题，单次按所选试卷为 48 / 64 / 80 题` : ""}。
        收藏只保存在当前浏览器，不上传。
      </p>

      <section className="card" style={{ padding: 16 }} aria-label="筛选">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <input
            className="input"
            style={{ flex: "1 1 200px", minWidth: 180 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索测评名称，如 MBTI、抑郁、焦虑"
            aria-label="搜索测评"
          />
          <label style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
            <input type="checkbox" checked={favOnly} onChange={(e) => setFavOnly(e.target.checked)} />
            仅看收藏
          </label>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }} role="tablist" aria-label="按板块筛选">
          {["全部", ...SECTIONS.map((s) => s.name)].map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={section === name}
              className="btn"
              style={
                section === name
                  ? { background: "var(--accent)", color: "var(--accent-ink)", borderColor: "var(--accent)" }
                  : undefined
              }
              onClick={() => setSection(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <p role="alert" style={{ color: "var(--bad)", marginTop: 16 }}>
          {error}
        </p>
      )}

      <p className="muted" style={{ fontSize: 13, margin: "16px 0 10px" }} aria-live="polite">
        共 {filtered.length} 套（全部 {tests.length} 套）
      </p>

      {grouped.map((g) => (
        <section key={g.name} aria-labelledby={`tc-${g.name}`} style={{ marginTop: 8 }}>
          <h2 id={`tc-${g.name}`} style={{ fontSize: 18, fontWeight: 700, margin: "18px 0 4px" }}>
            {g.name}
          </h2>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.7, margin: "0 0 10px" }}>
            {g.tagline}
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 14,
            }}
          >
            {g.items.map((t) => {
              const fav = favorites.includes(t.slug);
              return (
                <article key={t.slug} className="card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <span className="badge">{t.category}</span>
                    <span className="badge badge-violet">{LEVEL_LABEL[t.level] ?? t.level}</span>
                    <button
                      type="button"
                      className="btn"
                      style={{ marginLeft: "auto", padding: "2px 10px", fontSize: 12 }}
                      onClick={() => toggleFav(t.slug)}
                      aria-pressed={fav}
                      aria-label={fav ? `取消收藏${t.name}` : `收藏${t.name}`}
                    >
                      {fav ? "★ 已收藏" : "☆ 收藏"}
                    </button>
                  </div>
                  <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
                    <Link href={`/tests/${t.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                      {t.name}
                    </Link>
                  </h2>
                  <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                    {t.enName} · {t.typeLabel}
                  </p>
                  <p style={{ fontSize: 13.5, lineHeight: 1.7, margin: 0 }}>
                    题库 {t.bankTotal} 题 · 单次{" "}
                    {typeof t.perSitting === "number" ? `${t.perSitting} 题` : "48 / 64 / 80 题"}
                    {" · "}约 {t.minutes} 分钟 · {t.ageMin} 岁以上
                  </p>
                  <p className="muted" style={{ fontSize: 12.5, margin: 0 }}>
                    {t.evidenceTier}
                  </p>
                  <div style={{ marginTop: "auto" }}>
                    <Link className="btn btn-primary" href={`/tests/${t.slug}`}>
                      查看详情
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      {filtered.length === 0 && !error && (
        <p className="muted" style={{ marginTop: 20 }}>
          没有符合筛选条件的测评，请放宽筛选。
        </p>
      )}
    </div>
  );
}
