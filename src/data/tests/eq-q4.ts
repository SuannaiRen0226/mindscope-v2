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
 * MindScope v2.2.1 情商扩充题目（+10 题，合并后 25 SJT + 25 Likert = 50 题，5 维各 5+5）。
 */
export const eqExtraObjectiveQuestions2: SeedQuestion[] = [
  {
    dimensionCode: "emotion_perception",
    questionType: "situational_choice",
    assessmentMode: "objective_task",
    prompt: "好友刚开完一场不太顺利的求职面试，在微信上只发来一句“算了，也就那样吧”和三个省略号。最贴切的真实情绪线索识别是：",
    theoreticalNote: "低落伪装与简短克制语句背后的失望情绪捕捉（Branch 1）。",
    explanation: "用自嘲或“算了”淡化重要失败体验往往伴随未消化的挫败或沮丧，先温和留出倾听空间而非立刻讲道理最为恰当（B 项）。",
    options: [
      { label: "A", text: "他完全不在意这次面试结果，马上换个轻松玩笑转移话题最好", value: 0, isCorrect: false },
      { label: "B", text: "这句话多半包裹了失望与低落，适合先表达理解与陪伴意愿而非急着分析对错", value: 3, isCorrect: true },
      { label: "C", text: "他在怪你没有提前帮他修改简历", value: 0, isCorrect: false },
      { label: "D", text: "这代表他已经拿到了更好的保底录用通知", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "emotion_understanding",
    questionType: "situational_choice",
    assessmentMode: "objective_task",
    prompt: "当一个人长期承担超出掌控感的高负荷事务，却突然因为点外卖少了一双筷子这类小事大发雷霆时，最合乎情绪心理机制的解释是：",
    theoreticalNote: "情绪积压溢出效应与诱因—深层根源分离理解（Branch 3）。",
    explanation: "琐碎不便只是“最后一根稻草”，真正驱动强烈情绪反应的是长期累积的耗竭与失控感（C 项）。",
    options: [
      { label: "A", text: "这说明他天生脾气极度暴躁，毫无大局观", value: 0, isCorrect: false },
      { label: "B", text: "这双筷子一定是他当天遇到的最严重损失", value: 0, isCorrect: false },
      { label: "C", text: "小事只是累积压力的触发点，深层情绪源于长期高压负荷导致的调节资源枯竭", value: 3, isCorrect: true },
      { label: "D", text: "发完火后问题会自动消除，无需调整原工作量", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "emotion_regulation",
    questionType: "situational_choice",
    assessmentMode: "objective_task",
    prompt: "你收到一条语气生硬的跨部门协作消息，让你瞬间感到十分委屈又想冲动回怼。哪种在线情绪调节做法最具建设性？",
    theoreticalNote: "冲动反应延时冷却与认知重评调节（Branch 4 / Gross）。",
    explanation: "延迟发出带有情绪反击的文字、先做简短身体降温并重新核对对方是否仅因时间紧迫表达生硬，能避免无谓升级冲突（A 项）。",
    options: [
      { label: "A", text: "先不秒回，起身喝口水走动 3 分钟降降温，再从信息需求本身核对沟通要点", value: 3, isCorrect: true },
      { label: "B", text: "立刻用同样冰冷讽刺的措辞回发过去以维护气场", value: 0, isCorrect: false },
      { label: "C", text: "把截图发到多个闲聊群吐槽一整晚", value: 1, isCorrect: false },
      { label: "D", text: "强迫自己吞下所有委屈并立即无条件答应不合理要求", value: 1, isCorrect: false },
    ],
  },
  {
    dimensionCode: "emotion_utilization",
    questionType: "situational_choice",
    assessmentMode: "objective_task",
    prompt: "面对一个毫无头绪、需要海量创意发散的新方案策划，你发现自己今早心情格外轻松愉悦。根据情绪促进思维规律，你会如何善用这种状态？",
    theoreticalNote: "积极正性心境对发散联想广度的促进作用（Branch 2）。",
    explanation: "适度轻松愉悦的情绪有助于拓展认知联结广度与容错力，正适合推进脑暴构思与跨界方案探索（D 项）。",
    options: [
      { label: "A", text: "先强制压抑好心情，进入严肃紧绷状态后再开始想点子", value: 0, isCorrect: false },
      { label: "B", text: "把整上午全部用来机械核对发票和报销数字", value: 1, isCorrect: false },
      { label: "C", text: "害怕开心导致粗心，干脆推迟策划工作等低落一点再做", value: 0, isCorrect: false },
      { label: "D", text: "顺势借用这份开放灵活的心境先开展方案头脑风暴与草图发散，之后再安排细节校验", value: 3, isCorrect: true },
    ],
  },
  {
    dimensionCode: "empathy",
    questionType: "situational_choice",
    assessmentMode: "objective_task",
    prompt: "团队新来的实习生因为操作失误导致内部测试数据覆盖，自责得快要哭出来。作为资深伙伴，以下哪项回应最恰当？",
    theoreticalNote: "非羞辱性情绪安抚与问题共担边界平衡（Davis, 1983）。",
    explanation: "先稳住对方因害怕受罚引发的惊慌自责，明确区分“先救回数据/解决问题”与“责怪人”，既给予心理安全感又落实复盘规范（B 项）。",
    options: [
      { label: "A", text: "“连这么基础的操作都能弄错，以后重要事怎么敢交给你？”", value: 0, isCorrect: false },
      { label: "B", text: "“刚接触系统出疏漏很常见，先深呼吸别自责，我们一起看看备份怎么恢复，待会再补条防呆步骤。”", value: 3, isCorrect: true },
      { label: "C", text: "“没关系不用管它，反正也没人会发现，下班吧。”", value: 0, isCorrect: false },
      { label: "D", text: "“哭解决不了任何问题，你现在马上自己一个人重写全部数据。”", value: 0, isCorrect: false },
    ],
  },
];

export const eqExtraSelfReportQuestions2: SeedQuestion[] = [
  {
    dimensionCode: "emotion_perception",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: true,
    prompt: "我经常直到情绪突然爆发或头痛疲惫时，才意识到自己原来一整天都在憋着一股委屈或烦躁。",
    theoreticalNote: "迟滞情绪觉察倾向自评（反向计分检验项）。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_understanding",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "面对朋友看似生气或冷淡的言行，我常会思考他背后是否夹杂着不安、愧疚或顾虑，而不只是表面敌意。",
    theoreticalNote: "表层情绪与隐含驱动归因理解自评。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_regulation",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: true,
    prompt: "一旦有人当众质疑我的工作成果，哪怕只是局部细节建议，我也往往很难在当天把注意力拉回手头事情上。",
    theoreticalNote: "外部负面反馈引发的持续反刍难度（反向计分检验项）。",
    options: likert5Options(),
  },
  {
    dimensionCode: "emotion_utilization",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "当我隐约有些紧张警觉时，我会顺势用它来排查演讲漏洞或细节风险，而不是一味厌恶这份紧张。",
    theoreticalNote: "轻度警觉情绪向行动检查转化的自评。",
    options: likert5Options(),
  },
  {
    dimensionCode: "empathy",
    questionType: "likert_5",
    assessmentMode: "self_report",
    reverseScored: false,
    prompt: "倾听身边人倾诉烦恼时，我能把关注点放到“他此刻最需要什么支持”，而不是急于证明自己比他更辛苦。",
    theoreticalNote: "以他人为中心的非评判共情关注。",
    options: likert5Options(),
  },
];
