import type { SeedOption, SeedQuestion } from "./types";

function likert5Options(): SeedOption[] {
  return [
    { label: "1", text: "非常不符合", value: 1 },
    { label: "2", text: "比较不符合", value: 2 },
    { label: "3", text: "中立 / 不确定", value: 3 },
    { label: "4", text: "比较符合", value: 4 },
    { label: "5", text: "非常符合", value: 5 },
  ];
}

export const eqSelfReportQuestions: SeedQuestion[] = [
  // emotion_perception (16-18)
  {
    dimensionCode: "emotion_perception",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "当他人刻意用微笑或礼貌客套掩饰内心不满时，我通常能较快从眼神或语调微弱变化中察觉到不对劲。",
    theoreticalNote: "非语言微线索自我觉察信念。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_perception",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "在自己真正发脾气或崩溃之前，我往往能提前注意到胸闷、语速加快或注意力散涣等情绪预警信号。",
    theoreticalNote: "内部情绪信号早觉自评。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_perception",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: true,
    prompt: "很多时候直到身边的人明确问我“你今天是不是心情不好”，我才后知后觉地意识到自己其实已经烦躁很久了。",
    theoreticalNote: "情绪觉察延迟（反向计分题）。",
    options: likert5Options(),
  },

  // emotion_understanding (19-21)
  {
    dimensionCode: "emotion_understanding",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "感到情绪低落或烦躁时，我通常能用准确的词语分清自己到底是失望、愧疚、嫉妒还是单纯疲惫，而不是统称为“不开心”。",
    theoreticalNote: "情绪粒度（Emotional Granularity）自评。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_understanding",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: true,
    prompt: "当自己突然出现莫名的焦躁或沮丧时，我常常完全理不清到底是什么触发了它，也难以预判这种感受会持续多久。",
    theoreticalNote: "情绪因果理解受限（反向计分题）。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_understanding",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "我能理解一个人有时表面表现出强烈的防卫或愤怒，背后真正压着的是恐惧失去认可或深深的无力感。",
    theoreticalNote: "表层与深层复合情绪理解。",
    options: likert5Options(),
  },

  // emotion_regulation (22-24)
  {
    dimensionCode: "emotion_regulation",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "在突然收到尖锐批评或计划被打乱时，我能在给出冲动回击之前先为自己按下一两分钟的缓冲暂停键。",
    theoreticalNote: "冲动延迟与生理唤起降温自评。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_regulation",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: true,
    prompt: "一旦发生让人尴尬或懊恼的小插曲，相关画面会在我脑海里反复循环一整晚，很难把注意力切回正常生活。",
    theoreticalNote: "负面反刍持续性（反向计分题）。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_regulation",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "经历挫败后，我通常会从“这次事件本身有哪些可改进之处”去重新理解现状，而不会把失败泛化成对整个人生的否定。",
    theoreticalNote: "认知重评应用频率自评。",
    options: likert5Options(),
  },

  // emotion_utilization (25-27)
  {
    dimensionCode: "emotion_utilization",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "我会根据当天的精神状态与心情高低来调整工作顺序，比如精力平静敏锐时处理细节核对，兴致高昂时用来头脑风暴。",
    theoreticalNote: "情绪与任务类型协同安排。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_utilization",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: true,
    prompt: "只要我心情有一点不好或感到焦虑，当天原定的大部分学习或工作计划几乎都会陷入全面停摆。",
    theoreticalNote: "情绪易感导致的执行瘫痪（反向计分题）。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_utilization",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "面对重要挑战前的适度紧张感，我能把它看作身体在调动专注力，并借此完成更周全的准备。",
    theoreticalNote: "压力唤醒的功能性转化。",
    options: likert5Options(),
  },

  // empathy (28-30)
  {
    dimensionCode: "empathy",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "在听朋友倾诉烦恼时，我习惯先确认自己是否真正听懂了他的感受，而不是迫不及待地跳出来替他下判断或教他做事。",
    theoreticalNote: "倾听承接与观点采择自评。",
    options: likert5Options(),
  },
  {
    dimensionCode: "empathy",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: true,
    prompt: "当身处观点完全对立的争论中时，我几乎很难去设想对方究竟基于怎样的经历和担忧才会说出那样的话。",
    theoreticalNote: "认知观点采择受限（反向计分题）。",
    options: likert5Options(),
  },
  {
    dimensionCode: "empathy",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "在深刻理解并关心他人痛苦的同时，我也能保持清晰的心理界限，不至于让对方的负面情绪彻底拖垮自己的日常节奏。",
    theoreticalNote: "共情关注与边界防护平衡（区分共情关怀与个人痛苦）。",
    options: likert5Options(),
  },
];
