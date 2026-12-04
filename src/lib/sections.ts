// MindScope V2.0 — Stage 6: three plain-language sections replace the
// seven fine-grained categories. `Test.category` stores the section name
// (seed upserts it from the bank data); this module is the single source
// of truth for section order, intro copy and featured ("热门") placement.

export interface SectionMeta {
  name: string;
  tagline: string;
  /** Slugs in display order inside the section. */
  order: string[];
}

export const SECTIONS: SectionMeta[] = [
  {
    name: "思维与认知",
    tagline: "动脑筋的题目：推理、记忆、判断和学习方法，看看自己擅长哪种思考方式。",
    order: ["cognitive", "critical", "learning"],
  },
  {
    name: "人格与兴趣",
    tagline: "了解自己：性格倾向、兴趣方向和看重的东西，没有对错之分。",
    order: ["mbti", "bigfive", "hexaco", "riasec", "values", "self"],
  },
  {
    name: "情绪与状态",
    tagline: "最近的心情和压力：情绪理解、抑郁与焦虑筛查、压力感受。筛查不是诊断。",
    order: ["eq", "phq9", "gad7", "pss"],
  },
];

export const SECTION_NAMES = SECTIONS.map((s) => s.name);

/** Tests shown in the "热门推荐" row on the home page, in order. */
export const FEATURED_SLUGS = ["mbti", "phq9", "gad7", "cognitive"];

export function sectionIndex(name: string): number {
  const i = SECTIONS.findIndex((s) => s.name === name);
  return i === -1 ? SECTIONS.length : i;
}

export function sectionOrder(slug: string): number {
  for (const s of SECTIONS) {
    const i = s.order.indexOf(slug);
    if (i !== -1) return i;
  }
  return 999;
}
