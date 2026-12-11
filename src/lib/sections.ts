export interface PlatformSectionMeta {
  id: "thinking" | "personality" | "mood";
  name: string;
  tagline: string;
  categories: string[];
  order: string[];
}

export const PLATFORM_SECTIONS: PlatformSectionMeta[] = [
  {
    id: "thinking",
    name: "思维与认知",
    tagline:
      "聚焦逻辑、抽象、数字、语言、空间、工作记忆、模式识别与问题解决 8 维客观表现。",
    categories: ["cognitive"],
    order: ["cognitive"],
  },
  {
    id: "personality",
    name: "人格偏好",
    tagline:
      "覆盖 MBTI 连续光谱偏好与主流学术大五人格（IPIP-50），不贴固定标签、不作高低优劣评价。",
    categories: ["mbti", "personality"],
    order: ["mbti", "bigfive"],
  },
  {
    id: "mood",
    name: "情绪与状态",
    tagline:
      "覆盖双轨情绪能力评估与国际公开抑郁/焦虑/压力筛查自评；筛查仅作觉察提示，不是临床诊断。",
    categories: ["emotional", "screening", "psychological"],
    order: ["eq", "phq9", "gad7", "pss"],
  },
];

/** 首页热门推荐位顺序（确保热门 MBTI、大五人格、认知与 PHQ-9 直达可见） */
export const FEATURED_SLUGS = ["mbti", "bigfive", "cognitive", "phq9"];

export function getSectionForCategory(category: string): PlatformSectionMeta {
  return (
    PLATFORM_SECTIONS.find((s) => s.categories.includes(category)) ??
    PLATFORM_SECTIONS[PLATFORM_SECTIONS.length - 1]
  );
}

export function getSectionRank(category: string): number {
  const idx = PLATFORM_SECTIONS.findIndex((s) => s.categories.includes(category));
  return idx === -1 ? PLATFORM_SECTIONS.length : idx;
}

export function getSlugRankInSection(slug: string): number {
  for (const s of PLATFORM_SECTIONS) {
    const idx = s.order.indexOf(slug);
    if (idx !== -1) return idx;
  }
  return 999;
}
