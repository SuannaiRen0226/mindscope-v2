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

/**
 * MindScope v2.2 情商扩充题目（+10 题，合并后 20 客观 SJT + 20 主观 Likert = 40 题，5 维各 4+4）。
 */
export const eqExtraObjectiveQuestions: SeedQuestion[] = [
  {
    dimensionCode: "emotion_perception",
    questionType: "situational_choice",
    assessmentMode: "objective_task",
    prompt: "平时很爱在讨论中积极表达的同事小李，今天一整天都非常沉默，回复消息也只简短回“嗯”。最妥当的情绪线索判断是：",
    theoreticalNote: "言语外行为基线偏离与隐性状态线索捕捉（Mayer-Salovey Branch 1）。",
    explanation: "相比平常基线发生明显收敛通常意味着当下可能承载了压力、疲劳或情绪困扰，先不贴标签而给予适当关注最为稳妥（A 项）。",
    options: [
      { label: "A", text: "他今天与平常反差较大，可能正经历某种困扰或疲劳，宜温和留意并留出私下沟通空间", value: 3, isCorrect: true },
      { label: "B", text: "他肯定是在生你的气，必须立刻公开追问到底怎么了", value: 0, isCorrect: false },
      { label: "C", text: "这完全只是他性格变内向了，不必放在心上", value: 1, isCorrect: false },
      { label: "D", text: "说明他对工作失去兴趣，已经准备离职", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "emotion_understanding",
    questionType: "situational_choice",
    assessmentMode: "objective_task",
    prompt: "一位伙伴刚刚拿到自己期盼已久的晋升或奖学金消息，晚上聚会时却显得有些闷闷不乐、话很少。最贴合情绪机制的理解是：",
    theoreticalNote: "重要转变期并发的混合情绪（兴奋与新角色压力并存，Branch 3）。",
    explanation: "成就事件往往同时伴随着更高的责任预期、新环境不确定性与原有关系变动，出现混合或延迟波动十分常见（B 项）。",
    options: [
      { label: "A", text: "他一定觉得这个机会其实很不值一提，在炫耀低调", value: 0, isCorrect: false },
      { label: "B", text: "高光变化常夹杂对新责任的压力与关系变动感，喜悦与忐忑可以同时存在", value: 3, isCorrect: true },
      { label: "C", text: "他根本不懂得珍惜机会，心里只有不满足", value: 0, isCorrect: false },
      { label: "D", text: "可能只是没休息好，与今天的结果没有任何关系", value: 1, isCorrect: false },
    ],
  },
  {
    dimensionCode: "emotion_regulation",
    questionType: "situational_choice",
    assessmentMode: "objective_task",
    prompt: "你在重要会议上认真准备的方案被一位同事当众尖锐否定，你顿时感到脸颊发烫、十分生气。此刻较建设性的调节顺序是：",
    theoreticalNote: "当众受挫时的即时唤醒降档与就事论事调节（Branch 4 / Gross）。",
    explanation: "高唤醒愤怒下先做短暂呼吸停顿避免防卫反击，先确认批评指向的具体事实问题再作回应，既稳住专业形象又保住问题边界（C 项）。",
    options: [
      { label: "A", text: "立刻提高音量打断对方，指出他上个月的方案问题更多", value: 0, isCorrect: false },
      { label: "B", text: "直接合上电脑离开会议室，事后再也不跟对方配合", value: 1, isCorrect: false },
      { label: "C", text: "先停顿几秒放慢呼吸稳住语速，随后复述确认对方质疑的具体技术卡点再作回应", value: 3, isCorrect: true },
      { label: "D", text: "当场全盘自我否定并道歉，哪怕其实你的方案核心数据无误", value: 1, isCorrect: false },
    ],
  },
  {
    dimensionCode: "emotion_utilization",
    questionType: "situational_choice",
    assessmentMode: "objective_task",
    prompt: "你因为担心明天的重要演讲而辗转难眠。以下哪项最能把这份适度焦虑“转化运用”为有效支持（情绪促进思维）？",
    theoreticalNote: "利用中等紧迫唤醒驱动具象化准备（Branch 2）。",
    explanation: "情绪促进思维的关键在于顺应唤醒状态匹配任务：将弥散的“万一出错”拆解为过一遍开头提纲与高风险问答卡片，把能量落到可控动作上（A 项）。",
    options: [
      { label: "A", text: "起床花 10 分钟写下最担心的两三个问题及应急提纲卡片，随后安心休息", value: 3, isCorrect: true },
      { label: "B", text: "躺在床上强迫自己一秒都不许想演讲，越压抑越清醒", value: 1, isCorrect: false },
      { label: "C", text: "连夜把整篇逐字稿推翻重写三遍到凌晨四点", value: 0, isCorrect: false },
      { label: "D", text: "不断刷短视频麻醉自己，明天现场再临场发挥", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "empathy",
    questionType: "situational_choice",
    assessmentMode: "objective_task",
    prompt: "合作多年的搭档突然因家中急事工作接连失误，私下向你倾诉“感觉自己最近把生活和工作全搞砸了，愧对大家”。以下哪项回应最能体现有效共情与边界支持的平衡？",
    theoreticalNote: "共情关注（Empathic Concern）与非评判性承接。",
    explanation: "先接纳并确认对方当下的沉重与自责感受（不急着说教或轻描淡写），同时在具体工作交接上给出可分担的清晰边界，既温暖又可行（D 项）。",
    options: [
      { label: "A", text: "“别想太多，谁没出过错呢，大家很快就会忘掉的。”", value: 1, isCorrect: false },
      { label: "B", text: "“我早就提醒过你要把家事和工作分开了，现在只能自己扛过去。”", value: 0, isCorrect: false },
      { label: "C", text: "“这几天你什么都别管了，所有工作我替你全包了。”", value: 2, isCorrect: false },
      { label: "D", text: "“这段时间两边扛着确实太消耗了，你的难受很正常；今天先把急办的那两项我们拆开分担一下。”", value: 3, isCorrect: true },
    ],
  },
];

export const eqExtraSelfReportQuestions: SeedQuestion[] = [
  {
    dimensionCode: "emotion_perception",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "我能比较清楚地区分自己此刻主要是紧张焦虑、隐隐生气，还是单纯身体疲惫。",
    theoreticalNote: "情绪粒度与生理/情绪区分自评。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_understanding",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "在面对一个陌生或有压力的场合前，我通常能大致预判自己可能会产生哪些情绪波动。",
    theoreticalNote: "情绪前瞻预测理解自评。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_regulation",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "经历一次令人沮丧的挫折之后，我通常能在合理时间内通过休息或转换视角恢复行动节奏。",
    theoreticalNote: "情绪恢复韧性自评。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_utilization",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "我会根据当下的心情状态来灵活安排手头工作（例如平静清醒时核对细节，思维活跃时构思方案）。",
    theoreticalNote: "情绪状态与任务匹配运用自评。",
    options: likert5Options(),
  },
  {
    dimensionCode: "empathy",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: true,
    prompt: "在和别人意见发生明显冲突时，我往往很难先停下来去站在对方的角度想一想他为什么这样说。",
    theoreticalNote: "观点采择阻力（反向计分校验项）。",
    options: likert5Options(),
  },
];
