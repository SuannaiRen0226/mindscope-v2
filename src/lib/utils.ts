import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type EvidenceTier =
  | "standardized_verified"
  | "public_research_unvalidated_zh"
  | "unofficial_exploration"
  | "exploratory_self_developed"
  | "reflective_self_observation";

export const EVIDENCE_TIER_META: Record<
  EvidenceTier,
  { label: string; shortLabel: string; toneClass: string; description: string }
> = {
  standardized_verified: {
    label: "标准化与已验证量表",
    shortLabel: "已验证标准化",
    toneClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    description: "具备正式版权/公开标准化常模与同行评审信效度检验。",
  },
  public_research_unvalidated_zh: {
    label: "公开研究量表（中文待本土化验证）",
    shortLabel: "公开量表 · 待本土验证",
    toneClass: "bg-[#EEF4F8] text-[#1E3A5F] border-[#C5D8E6]",
    description: "题目源自国际公开学术量表（如 IPIP），原始英文版有大量研究，中文译本与本土常模尚未完成标准化验证。",
  },
  unofficial_exploration: {
    label: "非官方探索工具（非临床诊断）",
    shortLabel: "非官方探索",
    toneClass: "bg-[#F3F1FA] text-[#4C4391] border-[#D7D2F0]",
    description: "独立设计的偏好探索题库，不等同于官方商业版权量表，不作为诊断或筛选依据。",
  },
  exploratory_self_developed: {
    label: "探索性自研评估（待标准化）",
    shortLabel: "探索性自研",
    toneClass: "bg-amber-50 text-amber-900 border-amber-200",
    description: "基于心理学理论自行开发，尚未建立大规模代表性常模，禁止换算正式 IQ 或 EQ 分数。",
  },
  reflective_self_observation: {
    label: "团队设计反思性测试",
    shortLabel: "反思性自评",
    toneClass: "bg-slate-100 text-slate-700 border-slate-200",
    description: "面向自我观察与反思的工具，不具备标准化心理测量学效度，不可用于临床诊断。",
  },
};

export const CATEGORY_LABELS: Record<string, string> = {
  cognitive: "思维与认知",
  personality: "人格偏好",
  mbti: "人格偏好",
  emotional: "情绪与状态",
  screening: "情绪与状态",
  psychological: "心理探索",
};

export function formatDateTime(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "—";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0秒";
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  if (mins === 0) return `${secs}秒`;
  if (secs === 0) return `${mins}分钟`;
  return `${mins}分${secs}秒`;
}
