import type { SeedQuestion } from "./types";

export const mbtiQuestionsPart4: SeedQuestion[] = [
  // EI (+5)
  {
    dimensionCode: "EI",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "周末去参加一个几乎谁都不认识的兴趣线下沙龙，你通常会：",
    options: [
      { label: "A", text: "主动找身边空着的人打招呼攀谈，很快混个脸熟", value: 2, pole: "E" },
      { label: "B", text: "视现场氛围与当日状态而定", value: 1, pole: "middle" },
      { label: "C", text: "先找个靠边角落坐下听分享，等有人搭话再细聊", value: 2, pole: "I" },
    ],
  },
  {
    dimensionCode: "EI",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "工作或学习时大脑被一个棘手问题卡住了，你更常用哪种方式突破？",
    options: [
      { label: "A", text: "独自关起门安静画草稿、查资料，反复推敲清楚", value: 2, pole: "I" },
      { label: "B", text: "视问题类型灵活选用", value: 1, pole: "middle" },
      { label: "C", text: "直接找伙伴拉个小黑板边聊边吐出想法，说着说着就通了", value: 2, pole: "E" },
    ],
  },
  {
    dimensionCode: "EI",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "连续高强度社交两天（如婚礼、团建或展会）之后，你在回家的晚上更感到：",
    options: [
      { label: "A", text: "精力被明显抽空，急需一个人戴耳机静静待上几小时回血", value: 2, pole: "I" },
      { label: "B", text: "有一点累，但整体还算正常", value: 1, pole: "middle" },
      { label: "C", text: "依然挺兴奋充实，甚至意犹未尽想和要好朋友发消息复盘趣事", value: 2, pole: "E" },
    ],
  },
  {
    dimensionCode: "EI",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "在十来个人的线上或线下头脑风暴会上，你的常见发言节奏是：",
    options: [
      { label: "A", text: "刚闪过一个半成品点子就倾向先抛出来激活讨论", value: 2, pole: "E" },
      { label: "B", text: "看议题熟悉程度而定", value: 1, pole: "middle" },
      { label: "C", text: "在心里先把正反面梳理得比较完整后，再一次性简练提出", value: 2, pole: "I" },
    ],
  },
  {
    dimensionCode: "EI",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "相比于朋友圈广泛泛交，你心目中理想的人际圈层状态更接近：",
    options: [
      { label: "A", text: "三五个知根知底的深交好友足以支撑绝大多数日常分享", value: 2, pole: "I" },
      { label: "B", text: "看生活阶段变化，两者都能适应", value: 1, pole: "middle" },
      { label: "C", text: "喜欢结识各行各业不同圈层的新朋友，保持活跃连接面", value: 2, pole: "E" },
    ],
  },

  // SN (+5)
  {
    dimensionCode: "SN",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "打开一本全新领域的科普书或操作手册，你最常怎么阅读？",
    options: [
      { label: "A", text: "按目录从第一章基本定义与实操案例一页一页扎实往后看", value: 2, pole: "S" },
      { label: "B", text: "先浏览目录再决定具体读法", value: 1, pole: "middle" },
      { label: "C", text: "先翻看全书核心观点框架与未来推演章节，挑感兴趣的部分跳跃串联", value: 2, pole: "N" },
    ],
  },
  {
    dimensionCode: "SN",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "别人向你描述一次刚刚经历的精彩旅行或活动，你更爱听：",
    options: [
      { label: "A", text: "当时具体看到了什么风景、吃了哪家特色菜、时间路线怎么安排", value: 2, pole: "S" },
      { label: "B", text: "两者都挺爱听", value: 1, pole: "middle" },
      { label: "C", text: "这趟经历带给他什么灵光一现的新启发、感受隐喻与人生联想", value: 2, pole: "N" },
    ],
  },
  {
    dimensionCode: "SN",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "评估一个全新创意方案是否值得投入尝试，你更先看重：",
    options: [
      { label: "A", text: "它是否打破常规局限、指向未曾有人探索的新趋势与长远想象空间", value: 2, pole: "N" },
      { label: "B", text: "创意和可行性各看一半", value: 1, pole: "middle" },
      { label: "C", text: "现阶段资源条件、具体执行路径与可验证的历史成功先例是否扎实", value: 2, pole: "S" },
    ],
  },
  {
    dimensionCode: "SN",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "做一件需要重复多遍的常规工作或手工流程时，你通常：",
    options: [
      { label: "A", text: "耐心沿用既定熟练步骤稳稳做好每处细节，把误差降到最低", value: 2, pole: "S" },
      { label: "B", text: "看任务重要性决定是否创新", value: 1, pole: "middle" },
      { label: "C", text: "很快感到单调，忍不住琢磨怎么重构流程或用完全不同的新办法替代", value: 2, pole: "N" },
    ],
  },
  {
    dimensionCode: "SN",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "聊天时提到一个日常现象，你的第一思绪更倾向于：",
    options: [
      { label: "A", text: "很快联想到看似毫不相关的另一个行业规律或抽象哲理比喻", value: 2, pole: "N" },
      { label: "B", text: "偶尔会联想，但也会结合实例", value: 1, pole: "middle" },
      { label: "C", text: "马上调出自己亲眼见过或亲身经历过的某个具体鲜活片段来印证", value: 2, pole: "S" },
    ],
  },

  // TF (+5)
  {
    dimensionCode: "TF",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "团队里因分派一笔有限的绩效奖金发生激烈分歧，你做裁决时内心天平更先倾向于：",
    options: [
      { label: "A", text: "严格对齐事先约定好的量化产出贡献度指标，公事公办", value: 2, pole: "T" },
      { label: "B", text: "规则与成员当下实际付出的难处同样看重", value: 1, pole: "middle" },
      { label: "C", text: "着重体谅各人的近期辛劳与处境，尽量不让任何认真付出者感到寒心", value: 2, pole: "F" },
    ],
  },
  {
    dimensionCode: "TF",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "好友兴奋地让你点评他熬夜写的一份创业或求职企划书，可其中关键逻辑漏洞很大，你会：",
    options: [
      { label: "A", text: "先真诚夸赞他投入的勇气与闪光点，再用委婉商量的语气一点点带出修改想法", value: 2, pole: "F" },
      { label: "B", text: "视交情深浅采取折中方式表达", value: 1, pole: "middle" },
      { label: "C", text: "直接帮他把几处致命逻辑和算账硬伤条分缕析指出来，免得他出去踩大坑", value: 2, pole: "T" },
    ],
  },
  {
    dimensionCode: "TF",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "当别人的观点明显带有很强的个人情绪宣泄，却忽略了基本事实时，你的第一内心反应是：",
    options: [
      { label: "A", text: "忍不住在脑海里快速纠错，很想把事实链条和数据摆出来说理", value: 2, pole: "T" },
      { label: "B", text: "看情况决定先安抚还是先讲理", value: 1, pole: "middle" },
      { label: "C", text: "先理解他之所以那么激动背后一定憋屈坏了，对错可以待情绪降了再说", value: 2, pole: "F" },
    ],
  },
  {
    dimensionCode: "TF",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "被人误会或发生冷战纠纷后，什么更能让你彻底释怀、翻过这一页？",
    options: [
      { label: "A", text: "双方都能感受到彼此真正在乎这段关系、给予温和安抚与理解台阶", value: 2, pole: "F" },
      { label: "B", text: "说清事实与感受同样重要", value: 1, pole: "middle" },
      { label: "C", text: "把到底哪一步误解、谁负责什么逻辑边界白纸黑字厘清讲透", value: 2, pole: "T" },
    ],
  },
  {
    dimensionCode: "TF",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "在日常选择工作或研究方向时，哪句评价最能瞬间打动你的内驱力？",
    options: [
      { label: "A", text: "这个架构设计严谨透彻、无可辩驳地解决了核心效率难题", value: 2, pole: "T" },
      { label: "B", text: "理性价值与人文意义两者俱全", value: 1, pole: "middle" },
      { label: "C", text: "这件事实实在在地温暖并改善了许多具体普通人的真实生活", value: 2, pole: "F" },
    ],
  },

  // JP (+5)
  {
    dimensionCode: "JP",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "面对一项两周后才到截止日期的小组作业或汇报任务，你的个人节奏更常是：",
    options: [
      { label: "A", text: "前期拆好日期里程碑逐步完成，留出最后两天从容检查收尾", value: 2, pole: "J" },
      { label: "B", text: "取决于当时手头并行任务多少", value: 1, pole: "middle" },
      { label: "C", text: "前期先发散浏览素材不急于定型，临近最后三四天集中灵感高产输出", value: 2, pole: "P" },
    ],
  },
  {
    dimensionCode: "JP",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "难得有一个完全空白、没有任何安排的周六早上，你通常觉得怎么度过最自在？",
    options: [
      { label: "A", text: "根本不列清单，醒来看阳光和心情临时起意去散步、刷剧或探店", value: 2, pole: "P" },
      { label: "B", text: "只定一两件大概想做的事，其余随意", value: 1, pole: "middle" },
      { label: "C", text: "大致排一下上午干嘛下午干嘛，把心里挂念的几件小事有条不紊勾掉", value: 2, pole: "J" },
    ],
  },
  {
    dimensionCode: "JP",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "与朋友约好明天出门逛街或郊游，昨晚临睡前你更倾向：",
    options: [
      { label: "A", text: "提前定好集合时间、交通方案和备用雨天去处，心里才踏实", value: 2, pole: "J" },
      { label: "B", text: "只约个集合点，具体去哪到时商量", value: 1, pole: "middle" },
      { label: "C", text: "觉得计划太死很累，走到哪觉得好玩就临时拐进去最有意思", value: 2, pole: "P" },
    ],
  },
  {
    dimensionCode: "JP",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "在面对还没最终敲定、充满变数的待定决策（比如不确定选哪套方案）时：",
    options: [
      { label: "A", text: "喜欢把窗口多敞开一阵子，尽量收集到最后一刻的新线索再决定", value: 2, pole: "P" },
      { label: "B", text: "视事务紧迫程度灵活把握收口时间", value: 1, pole: "middle" },
      { label: "C", text: "悬而未决会让我持续耗神，尽早拍板落定并开始执行才最轻松", value: 2, pole: "J" },
    ],
  },
  {
    dimensionCode: "JP",
    questionType: "single_choice",
    assessmentMode: "situational_preference",
    reverseScored: false,
    prompt: "当手头一件持续了很久的重要事务终于敲下确定键、完结归档时，你更直观的心理状态是：",
    options: [
      { label: "A", text: "立刻产生“终于搞定收工、井井有条”的极大满足感，顺手开启下一项清单", value: 2, pole: "J" },
      { label: "B", text: "既高兴收官，又有点好奇还可以延伸什么点子", value: 1, pole: "middle" },
      { label: "C", text: "短暂松口气之余常觉得“如果再留两天说不定还能改出更好玩的新版本”", value: 2, pole: "P" },
    ],
  },
];
