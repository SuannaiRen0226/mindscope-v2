// MindScope V2.0 — test centre (Stage 3): six combinable filters —
// search, category, difficulty level, duration, evidence status, favorites.
// Favorites live in localStorage only (anonymous, no account).
// Each card distinguishes bank total from per-sitting count.
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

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
  const [category, setCategory] = useState("全部");
  const [level, setLevel] = useState("全部");
  const [duration, setDuration] = useState("全部");
  const [evidence, setEvidence] = useState("全部");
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

  const categories = useMemo(
    () => ["全部", ...Array.from(new Set(tests.map((t) => t.category)))],
    [tests],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tests.filter((t) => {
      if (q && !(t.name + t.enName + t.category + t.typeLabel).toLowerCase().includes(q)) return false;
      if (category !== "全部" && t.category !== category) return false;
      if (level !== "全部" && t.level !== level) return false;
      if (duration === "≤10 分钟" && t.minutes > 10) return false;
      if (duration === "11–20 分钟" && (t.minutes <= 10 || t.minutes > 20)) return false;
      if (duration === "20 分钟以上" && t.minutes <= 20) return false;
      if (evidence === "探索性" && !t.evidenceTier.includes("探索")) return false;
      if (evidence === "有研究基础" && t.evidenceTier.includes("探索")) return false;
      if (favOnly && !favorites.includes(t.slug)) return false;
      return true;
    });
  }, [tests, query, category, level, duration, evidence, favOnly, favorites]);

  return (
    <div className="fade-in">
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: "4px 0 4px" }}>测试中心</h1>
      <p className="muted" style={{ fontSize: 14, margin: "0 0 16px", lineHeight: 1.7 }}>
        10 套测评 · 题库总量与单次题量分开标注（认知测评题库 96 题，单次按所选试卷为 48 / 64 / 80 题）。
        收藏只保存在当前浏览器，不上传。
      </p>

      <section className="card" style={{ padding: 16 }} aria-label="筛选">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
          <label style={{ fontSize: 13 }}>
            <span className="muted">搜索</span>
            <input
              className="input"
              style={{ marginTop: 4 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="测评名称 / 类别"
              aria-label="搜索测评"
            />
          </label>
          <label style={{ fontSize: 13 }}>
            <span className="muted">分类</span>
            <select className="input" style={{ marginTop: 4 }} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="按分类筛选">
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label style={{ fontSize: 13 }}>
            <span className="muted">难度</span>
            <select className="input" style={{ marginTop: 4 }} value={level} onChange={(e) => setLevel(e.target.value)} aria-label="按难度筛选">
              {["全部", "basic", "standard", "advanced"].map((l) => (
                <option key={l} value={l}>
                  {l === "全部" ? "全部" : LEVEL_LABEL[l]}
                </option>
              ))}
            </select>
          </label>
          <label style={{ fontSize: 13 }}>
            <span className="muted">时长</span>
            <select className="input" style={{ marginTop: 4 }} value={duration} onChange={(e) => setDuration(e.target.value)} aria-label="按时长筛选">
              {["全部", "≤10 分钟", "11–20 分钟", "20 分钟以上"].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label style={{ fontSize: 13 }}>
            <span className="muted">科学依据状态</span>
            <select className="input" style={{ marginTop: 4 }} value={evidence} onChange={(e) => setEvidence(e.target.value)} aria-label="按科学依据状态筛选">
              {["全部", "探索性", "有研究基础"].map((e) => (
                <option key={e}>{e}</option>
              ))}
            </select>
          </label>
          <label style={{ fontSize: 13, display: "flex", alignItems: "flex-end", gap: 6, paddingBottom: 10 }}>
            <input type="checkbox" checked={favOnly} onChange={(e) => setFavOnly(e.target.checked)} />
            仅看收藏
          </label>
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
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 14,
        }}
      >
        {filtered.map((t) => {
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
      {filtered.length === 0 && !error && (
        <p className="muted" style={{ marginTop: 20 }}>
          没有符合筛选条件的测评，请放宽筛选。
        </p>
      )}
    </div>
  );
}
