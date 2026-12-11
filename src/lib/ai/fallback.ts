import type { AIReportSections, DimensionScoreItem } from "@/types/assessment";
import type { AnalysisGenerationInput } from "./prompt";

function buildCognitiveFallback(input: AnalysisGenerationInput): AIReportSections {
  const { rawSummary, dimensionScores, difficultyBreakdown, timingStats } = input;
  const sorted = [...dimensionScores].sort(
    (a, b) => b.normalizedScore - a.normalizedScore
  );
  const topTwo = sorted.slice(0, 2);
  const bottomTwo = sorted.slice(-2);

  const basicDiff = difficultyBreakdown?.find((d) => d.difficulty === "basic");
  const medDiff = difficultyBreakdown?.find((d) => d.difficulty === "medium");
  const hardDiff = difficultyBreakdown?.find((d) => d.difficulty === "hard");

  const overview = `本次《${input.testTitle}》共完成 ${rawSummary.answeredCount}/${rawSummary.totalQuestions} 题，总体客观正确率为 ${rawSummary.overallAccuracyPercent ?? 0}%（答对 ${rawSummary.totalCorrect ?? 0} 题），总计耗时 ${timingStats?.totalElapsedSec ?? 0} 秒（平均每题 ${timingStats?.averageSecPerQuestion ?? 0} 秒）。从 8 个认知维度分布来看，本次在「${topTwo.map((d) => d.shortName).join("」「")}」任务中准确率较高，而在「${bottomTwo.map((d) => d.shortName).join("」「")}」题目中出现了更多失误。需要特别说明：本结果仅反映您本次在特定探索性题目集上的作答表现，不换算为标准 IQ，也不构成智力上限结论。`;

  const dimensionAnalyses = dimensionScores.map((dim) => ({
    dimensionCode: dim.code,
    dimensionName: dim.name,
    whatItSuggests: `本次得分为 ${dim.normalizedScore} 分（内部尺度，答对 ${dim.correctCount ?? 0}/${dim.totalCount ?? 0} 题，${dim.levelLabel}）。${dim.interpretation}`,
    whatItDoesNotMean: `该指标不代表经过全国常模校准的标准智力分测验水平，也不能单独用于预测学业或职业成就；单维仅含 ${dim.totalCount ?? 4} 题，受即时注意力与审题节奏影响明显。`,
  }));

  const crossDimensionLinks: string[] = [
    `优势支撑与相对薄弱区对照：本次「${topTwo[0]?.shortName}」（${topTwo[0]?.normalizedScore}%）表现相对稳健，而「${bottomTwo[bottomTwo.length - 1]?.shortName}」（${bottomTwo[bottomTwo.length - 1]?.normalizedScore}%）得分偏低。遇到跨信息整合任务时，可尝试把抽象规则显性化为步骤清单再作答。`,
    `难度梯度稳定度分析：基础题正确率 ${basicDiff?.accuracyPercent ?? 0}%、中等题 ${medDiff?.accuracyPercent ?? 0}%、高难题 ${hardDiff?.accuracyPercent ?? 0}%。${
      (basicDiff?.accuracyPercent ?? 0) < 75
        ? "基础梯度也存在一定失分，提示作答中可能存在读题过快或条件遗漏问题。"
        : (hardDiff?.accuracyPercent ?? 0) >= 75
          ? "高难梯度依然保持了较高的规则提取准确性，说明复杂多约束下的推理稳定性较好。"
          : "随题目规则叠加，正确率呈常规阶梯下降，说明单规则任务稳健，而多重条件同步加工负荷尚有优化空间。"
    }`,
    `时间节奏与准确度关联：平均单题耗时 ${timingStats?.averageSecPerQuestion ?? 0} 秒。${
      (timingStats?.averageSecPerQuestion ?? 0) < 12
        ? "整体作答偏快，建议对高难逻辑与多属性矩阵增加二次验算。"
        : "作答节奏从容，若部分题目耗时较长，可结合错题解析定位是概念不熟还是验算路径冗长。"
    }`,
  ];

  const strengths = [
    `相对突出维度：「${topTwo[0]?.name}」本次达到 ${topTwo[0]?.normalizedScore}%，表明在相关题型上规则提取较为精准。`,
    `次强支撑维度：「${topTwo[1]?.name}」本次达到 ${topTwo[1]?.normalizedScore}%，可作为您处理复杂问题时的核心思考抓手。`,
    basicDiff && basicDiff.accuracyPercent >= 75
      ? `基础推理基线稳健：基础梯度正确率达到 ${basicDiff.accuracyPercent}%，具备可靠的基础信息解码能力。`
      : `能完成全套 ${rawSummary.totalQuestions} 道多模态（图形、序列、工作记忆、文字逻辑）高专注力任务的连续作答，具备耐受连续认知负荷的基础条件。`,
  ];

  const potentialBlindSpots = [
    `相对薄弱项提示：「${bottomTwo[bottomTwo.length - 1]?.name}」（${bottomTwo[bottomTwo.length - 1]?.normalizedScore}%）本次失误较多，在高压限时的同类型任务下容易产生偏差。`,
    hardDiff && hardDiff.accuracyPercent < 50
      ? "多约束耦合与高工作记忆负荷下易漏条件：当信息超过 3 个并行规则时，建议用草稿纸辅助外部卸载记忆负担。"
      : "警惕熟练区带来的思维惯性：在看似直观的中等难度题目中，若跳过反向检验步骤，同样可能误入直觉陷阱。",
  ];

  return {
    overview,
    dimensionAnalyses,
    crossDimensionLinks,
    strengths,
    potentialBlindSpots,
    realLifeManifestations: {
      learning: `在学习复杂新知识时，倾向优先调动「${topTwo[0]?.shortName}」去建立理解框架；面对偏「${bottomTwo[bottomTwo.length - 1]?.shortName}」的材料（如长公式推导或抽象图表），拆分为小步示例会吸收更快。`,
      dailyLife: "日常规划与多线任务处理中，显性列出关键约束清单（而非纯靠脑记）能显著减少遗漏细节的概率。",
      relationships: "认知加工速度或角度差异容易引起协作误解——例如更擅长抽象跳跃的一方可能觉得对方拘泥细节，而重细节验证的一方会觉得对方结论跳跃。",
      communication: "汇报或争论时，把隐含前提和推理中间步补全，可以有效提升与不同认知偏好伙伴的对齐效率。",
      decisionMaking: "在面对信息不完备的决策时，适度结合直觉初筛与逐条反证检验（如寻找反例），有助于降低证实偏差。",
      stressCoping: "疲惫或时间紧迫时，工作记忆容错空间率先缩小，此时最容易出现读漏“否定词”或“逆序要求”等低级偏差，适时短暂休息比硬撑更有效。",
    },
    developmentSuggestions: [
      {
        target: bottomTwo[bottomTwo.length - 1]?.shortName || "薄弱维度",
        action: `针对本次得分偏低的「${bottomTwo[bottomTwo.length - 1]?.name}」，展开下方逐题解析面板，逐一复盘错因是“规则未看清”还是“变换方向弄反”，并做 3–5 分钟类似专项练习。`,
      },
      {
        target: "高负荷审题策略",
        action: "遇到 3 个以上并列约束条件（如逻辑调度或三属性矩阵）时，养成先固定一个属性做排除、再逐个交叉核对的习惯。",
      },
      {
        target: "认知节奏平衡",
        action: "保持作息充足与减少多任务切换干扰，避免把工作记忆耗费在无谓的环境分心上。",
      },
    ],
    scientificLimitations: `${input.normativeNote} ${input.confidenceNote} 本报告任何文字不得替代临床神经心理评估或正式学业潜能测验。`,
  };
}

function buildEqFallback(input: AnalysisGenerationInput): AIReportSections {
  const { rawSummary, dimensionScores } = input;
  const sorted = [...dimensionScores].sort(
    (a, b) => b.normalizedScore - a.normalizedScore
  );
  const top = sorted[0];
  const bottom = sorted[sorted.length - 1];
  const gap = rawSummary.objectiveVsSubjectiveGap;

  const halfCount = Math.round(rawSummary.totalQuestions / 2);
  const overview = `本次《${input.testTitle}》完成了全部 ${rawSummary.answeredCount} 题，综合内部维度均分为 ${rawSummary.overallPercent ?? 0} 分。其中，${halfCount} 道客观情境判断任务（SJT）总体得分率为 ${gap?.objectivePercent ?? 0}%，${rawSummary.totalQuestions - halfCount} 道主观自我报告折算分为 ${gap?.subjectivePercent ?? 0}%（两者差值 ${gap ? (gap.gapPoints >= 0 ? `+${gap.gapPoints}` : gap.gapPoints) : 0} 分）。${gap?.note ?? ""} 在五个维度中，「${top?.name}」得分相对较高（${top?.normalizedScore} 分），「${bottom?.name}」相对偏低（${bottom?.normalizedScore} 分）。本结果仅供个人觉察与沟通风格参考，非标准化商业 EQ 分数。`;

  const dimensionAnalyses = dimensionScores.map((dim) => ({
    dimensionCode: dim.code,
    dimensionName: dim.name,
    whatItSuggests: `综合尺度 ${dim.normalizedScore} 分（${dim.levelLabel}）；其中客观情境任务得分率 ${dim.objectiveScore ?? "—"}%，主观自评折算 ${dim.subjectiveScore ?? "—"}%（Likert 均值 ${dim.meanScore ?? "—"}/5）。${dim.interpretation}`,
    whatItDoesNotMean: "不表示先天固定的性格情商高低，也不代表在所有亲密或高压情境下都只能以固定模式反应；主观项可能受近期心情与社会期许影响。",
  }));

  const crossDimensionLinks: string[] = [
    `主客观校准度剖析：${gap?.note ?? "主客观表现大体均衡。"} 若某维度“主观明显高于客观”，提示您认同高情绪素养的理念，但在具体冲突脚本的细腻判别上还可继续打磨实操策略。`,
    `觉察与调节的协同链条：情绪识别（${dimensionScores.find((d) => d.code === "emotion_perception")?.normalizedScore ?? 0} 分）与情绪理解（${dimensionScores.find((d) => d.code === "emotion_understanding")?.normalizedScore ?? 0} 分）常构成调节（${dimensionScores.find((d) => d.code === "emotion_regulation")?.normalizedScore ?? 0} 分）的前置条件——只有先给情绪精确命名，才更容易选出认知重评而非压抑。`,
    `共情深度与心理边界联动：共情得分（${dimensionScores.find((d) => d.code === "empathy")?.normalizedScore ?? 0} 分）需结合情绪调节一起看，高共情且调节稳健的人既能温柔承接他人，也不易被他人焦虑耗竭。`,
  ];

  const strengths = [
    `相对优势维度：「${top?.name}」（${top?.normalizedScore} 分），在日常人际或自我调适中往往成为您的自然强项。`,
    gap && gap.objectivePercent >= 70
      ? `情境策略辨识稳健：在客观 SJT 任务中达到 ${gap.objectivePercent}% 的策略拟合度，说明您清楚建设性沟通与有效调节的常见原则。`
      : "完成了双轨（客观情境 + 含反向题自评）检验，获得了审视“自我印象 vs 实际策略选择”对照面的起点。",
    "具备通过具体情景题复盘情绪机制的反思意愿，这是持续提升人际沟通敏捷度的关键前提。",
  ];

  const potentialBlindSpots = [
    `重点关注区间：「${bottom?.name}」（${bottom?.normalizedScore} 分）目前得分相对靠后，容易成为高压冲突下率先出现消耗的短板。`,
    gap && gap.gapPoints >= 15
      ? `注意自我评估乐观偏差：主观感觉（${gap.subjectivePercent}%）高于情景选择（${gap.objectivePercent}%），遇真实冲突时切忌仅凭直觉脱口而出，可多做暂停校验。`
      : gap && gap.gapPoints <= -15
        ? `留意过度自省或苛责倾向：实际情景判断（${gap.objectivePercent}%）明显好于自我打分（${gap.subjectivePercent}%），建议多客观肯定自己已有的处理智慧。`
        : "留意在连续疲惫或睡眠不足时，原有稳定的情绪缓冲空间可能临时变窄，需要刻意留白恢复。",
  ];

  return {
    overview,
    dimensionAnalyses,
    crossDimensionLinks,
    strengths,
    potentialBlindSpots,
    realLifeManifestations: {
      learning: "在学习或攻克困难任务时，能否顺利识别挫败感并将其转为“拆解盲区清单”，直接决定了专注力中断后的恢复速度。",
      dailyLife: "面对琐碎摩擦或临时变故，建立 2 分钟生理降温（深呼吸/离开现场）有助于大幅降低事后懊悔。",
      relationships: `在亲密与亲友关系中，先验证并承接对方情绪（如“听起来这确实委屈”），往往比急着讲道理更能融化防卫。`,
      communication: "在分歧邮件或跨组沟通里，剥离人身指责情绪、聚焦客观事实与时间边界，能同时保住专业度与人际尊重。",
      decisionMaking: "顺应当前情绪的能量特征安排工作（谨慎平稳时核查细节，开放积极时构思方案），比硬逼自己对抗心情更省力。",
      stressCoping: "连续高压之后出现对亲近人发脾气或对工作麻木，往往是延迟情绪信号；及早觉察身体紧绷并在低耗时段修复至关重要。",
    },
    developmentSuggestions: [
      {
        target: bottom?.shortName || "核心改进维度",
        action: `聚焦「${bottom?.name}」，下周尝试在真实事件发生后花 3 分钟写下“触发事件 — 身体信号 — 第一念头 — 替代视角”四栏记录。`,
      },
      {
        target: "客观情境策略迁移",
        action: "查看本报告中客观情境判断（SJT）题目的理论解析，挑选 2 道您与推荐最优策略不一致的题，对照思考差异原因。",
      },
      {
        target: "自我评价与反馈校准",
        action: "向一位信任的伙伴征求一次就事论事的沟通感受反馈，对比他人视角与自身感受之间的异同。",
      },
    ],
    scientificLimitations: `${input.normativeNote} ${input.confidenceNote} 若长期存在严重情绪困扰、睡眠障碍或功能受损，请及时寻求正规心理咨询师或精神科医生专业帮助。`,
  };
}

function buildMbtiFallback(input: AnalysisGenerationInput): AIReportSections {
  const { rawSummary, dimensionScores } = input;
  const code = rawSummary.mbtiCode || "—";
  const uncertainAxes = rawSummary.mbtiUncertainAxes ?? [];

  const getDim = (c: string): DimensionScoreItem | undefined =>
    dimensionScores.find((d) => d.code === c);
  const ei = getDim("EI");
  const sn = getDim("SN");
  const tf = getDim("TF");
  const jp = getDim("JP");

  const overview = `本次《${input.testTitle}》完成了全部 ${rawSummary.answeredCount} 道生活与工作情境偏好题。您在四组连续维度上的相对偏好比例为：${dimensionScores.map((d) => `${d.poleLeft} ${d.leftPercent}% / ${d.poleRight} ${d.rightPercent}%`).join("，")}，汇总参考偏好代码为「${code}」。${
    uncertainAxes.length > 0
      ? `需要特别提示：您在 ${uncertainAxes.join("、")} 维度落在 45%–55% 中间均衡不确定区，这意味着您在该维度兼有两极特征，四字母代码仅供参考，不同时段复测可能自然切换。`
      : "四组维度的偏好倾向均超过中间均衡区间，显示出相对明确的行为习惯倾向，但仍属于连续分布中的相对位置。"
  } 本工具为非官方探索版本，人格偏好无任何高低优劣之分。`;

  const dimensionAnalyses = dimensionScores.map((dim) => ({
    dimensionCode: dim.code,
    dimensionName: dim.name,
    whatItSuggests: `当前连续分布为 ${dim.poleLeft} ${dim.leftPercent}% vs ${dim.poleRight} ${dim.rightPercent}%（${dim.levelLabel}）。${dim.interpretation}`,
    whatItDoesNotMean: `不能据此推断您的智力水平、职场胜任力上限或道德品行；处于 ${dim.poleLeft} 端也不代表完全排斥 ${dim.poleRight} 端行为，人在不同角色下均具备情境调适能力。`,
  }));

  const crossDimensionLinks: string[] = [
    `信息采集与决策风格耦合（${(sn?.leftPercent ?? 50) >= 50 ? "S" : "N"} + ${(tf?.leftPercent ?? 50) >= 50 ? "T" : "F"}）：实感/直觉决定了您更关注一手事实还是抽象图景，思考/情感决定了评估分歧时优先看逻辑规则还是人际价值，二者共同塑造了您解决陌生议题的习惯起手式。`,
    `注意朝向与节奏管理联动（${(ei?.leftPercent ?? 50) >= 50 ? "E" : "I"} + ${(jp?.leftPercent ?? 50) >= 50 ? "J" : "P"}）：外向/内向影响社交回血方式，判断/知觉影响计划收口与留白偏好；明白自己的组合节奏有助于减少强制模仿他人作息带来的内耗。`,
    uncertainAxes.length > 0
      ? `中间均衡带弹性提示：${uncertainAxes.join("、")} 处于中间地带，往往象征着较高的角色适应灵活性，但在需要快速表态时也可能产生短暂的“两种声音拉扯感”。`
      : "显著偏向一侧的维度虽然能带来高效稳定的自动反应，但在极端情境下也可能演化为对另一侧视角的盲区。",
  ];

  const strengths = dimensionScores.map((d) => {
    if (d.uncertainZone) {
      return `${d.shortName} 处于双极均衡带：具备在 ${d.poleLeft} 与 ${d.poleRight} 两种风格间灵活换挡的适应弹性。`;
    }
    const dom = (d.leftPercent ?? 50) >= 50 ? d.poleLeft : d.poleRight;
    const pct = (d.leftPercent ?? 50) >= 50 ? d.leftPercent : d.rightPercent;
    return `${d.shortName}（偏向 ${dom} ${pct}%）：${d.interpretation}`;
  });

  const potentialBlindSpots = [
    ei && !ei.uncertainZone
      ? (ei.leftPercent ?? 50) > 55
        ? "偏 E 端时有时在内部充分沉淀前便脱口而出，或在独处深度专注方面较易坐不住。"
        : "偏 I 端时有时在脑内打磨过久导致表达时机错过，或长期高社交会议后电量消耗过快。"
      : "在能量朝向均衡状态下，需留意同时答应过多公开协作与独立深度工作而造成的精力拉扯。",
    jp && !jp.uncertainZone
      ? (jp.leftPercent ?? 50) > 55
        ? "偏 J 端时面临突发规则改写或开放式模糊探索任务时，容易比平时更早出现焦躁感。"
        : "偏 P 端时对外部硬截止节点与枯燥收尾归档容易产生拖延，需要刻意借外部锚点收口。"
      : "在计划与弹性之间保持平衡时，宜预先约定哪些环节必须死守节点、哪些部分留足自由探索。",
  ];

  return {
    overview,
    dimensionAnalyses,
    crossDimensionLinks,
    strengths,
    potentialBlindSpots,
    realLifeManifestations: {
      learning: (sn?.leftPercent ?? 50) >= 50
        ? "偏好从具体案例、清晰步骤与即时可操练的任务入手，先落地手感再反推理论全貌通常效率最高。"
        : "偏好先抓住整体框架、底层为什么成立以及跨领域类比，随后再补齐具体细节与常规练习。",
      dailyLife: (jp?.leftPercent ?? 50) >= 50
        ? "环境有序、重要日期有明确预期和预案时最放松，适合把重复琐事固化为轻量例行习惯。"
        : "需要生活中保留足够留白与偶遇感，在“大方向框定 + 小细节随兴”的轻结构下精力最持久。",
      relationships: (tf?.leftPercent ?? 50) >= 50
        ? "在亲密或好友互动中倾向通过“帮对方解决具体问题、给出客观分析”来表达在乎，有时需注意先确认对方当下是否只需要情绪陪伴。"
        : "天然关注气氛融洽与彼此内在感受，在维护关系温度同时，也值得练习在原则问题上温和而坚定地表达不认同。",
      communication: (ei?.leftPercent ?? 50) >= 50
        ? "善于通过实时讨论碰撞激发灵感，面对偏内倾同事时留出会前书面预读和会后安静消化时间，协作质量会更好。"
        : "擅长条理书面梳理与深度一对一沟通，大型即时会议前可提前记下 1–2 个核心发言要点以免灵感被快节奏淹没。",
      decisionMaking: "重大决策时有意识调用非习惯侧作为“第二意见”（如偏逻辑的补充人际感受影响评估，偏直觉的补充一手数据边界核对），能显著提高决策鲁棒性。",
      stressCoping: "连续高压会放大习惯侧的僵化或触发反常反应（例如平日有条理者突然陷入琐碎焦虑，平日随和者突然情绪防卫）；及时识别并回归自身偏好的回血方式最为关键。",
    },
    developmentSuggestions: [
      {
        target: "用光谱思维替代标签固化",
        action: `将「${code}」视作此时此刻的偏好快照而非人生说明书，关注具体某项比例（如 52% vs 85%）背后的真实行为习惯。`,
      },
      {
        target: "练习非舒适区微调适",
        action: "每周挑 1 件低风险小事体验对称侧做法——例如偏规划者留出一个不设表的周六下午，偏随性者为一个关键目标设定 25 分钟无干扰收尾块。",
      },
      {
        target: "跨风格协作翻译",
        action: "与沟通节奏相反的伙伴共事时，在对话前主动明说自己的信息习惯（例如“我需要十分钟安静看下材料”或“我想先口头顺一遍大框架”）。",
      },
    ],
    scientificLimitations: `${input.interpretationScope} ${input.confidenceNote} 请勿用四字母标签限制自己的职业选择或给他人贴刻板印象标签。`,
  };
}

function buildScreeningFallback(
  input: AnalysisGenerationInput
): AIReportSections {
  const { rawSummary, dimensionScores } = input;
  const screening = rawSummary.screening;
  const totalScore = screening?.totalScore ?? 0;
  const maxScore = screening?.maxScore ?? 27;
  const isPss = input.testSlug === "pss";
  const isPhq9 = input.testSlug === "phq9";
  const selfHarmFlag = Boolean(screening?.selfHarmFlag);
  const ratio = maxScore > 0 ? totalScore / maxScore : 0;

  const bandSentence = screening?.referenceBand
    ? `对照原量表文献常用分界，当前总分位于「${screening.referenceBand}」。`
    : "本量表在学术界没有公认的临床轻/中/重度分界线，平台严格仅呈现总分而不划定等级。";

  const overview = `${
    selfHarmFlag
      ? "【优先关注安全提示】您在 PHQ-9 第 9 题关于自我伤害或轻生意念的条目中选择了非零频率。请务必第一时间与信任的亲友沟通、联系医院心理科或拨打全国统一 24 小时心理援助热线 12356。\n\n"
      : ""
  }本次《${input.testTitle}》完成了 ${rawSummary.answeredCount}/${rawSummary.totalQuestions} 题，总分为 ${totalScore} / ${maxScore} 分（评估时间窗：${screening?.timeframeLabel ?? "近期状态"}）。${bandSentence} 需要再次明确：所有自评与筛查分数仅反映近期主观体验频率，不能用于确诊或排除任何心理或精神疾病。`;

  const dimensionAnalyses = dimensionScores.map((dim) => ({
    dimensionCode: dim.code,
    dimensionName: dim.name,
    whatItSuggests: `本次原始总分为 ${dim.rawScore} / ${dim.maxRawScore} 分。${dim.interpretation}`,
    whatItDoesNotMean:
      "该总分不代表医学或精神科诊断结论，也不能反映您的个人价值或永久性状态；近期睡眠不足、学业/工作压力、身体不适或突发事件均会显著推高短期分值。",
  }));

  const crossDimensionLinks: string[] = [
    `时间窗与情境联动：${screening?.referenceBandNote ?? "分数仅反映特定时间窗内的自我观察。"}`,
    "身心节律互馈机制：情绪低落、持续担忧与主观压力感往往与睡眠碎片化、精力耗竭及注意力下降相互放大，稳定基础作息常常是最具性价比的减压支点。",
    isPss
      ? "正向压力感与反向掌控感平衡：PSS-10 同时包含压力负荷项与生活掌控感反向项，提升哪怕一项日常可控小事的确定性，也能有效缓和整体失控感。"
      : "筛查分数的真实定位：量表总分的核心价值在于提醒自己“近期是否需要暂停一下、被看见或寻求支持”，而非给自己贴上冰冷的病理标签。",
  ];

  const strengths = [
    "愿意花几分钟坦诚审视近期的真实情绪与压力信号，本身就是主动自我照顾的重要一步。",
    ratio < 0.35
      ? "当前报告的困扰频率整体相对温和，说明近期具备一定的基础情绪缓冲空间。"
      : "能够清晰识别自身正承受较高的情绪或压力负荷，有助于您尽早调整预期并调动外部支持资源。",
    "所有历史记录均支持跨期留存与一键清除，便于您在状态调整后复测观察自身纵向变化趋势。",
  ];

  const potentialBlindSpots = [
    "切忌将单次自评总分等同于临床确诊结果，也不应因低分而强撑忽略持续存在的不适感受。",
    ratio >= 0.4 || selfHarmFlag
      ? "当负荷较重时，个体容易陷入孤立自责或“等扛过去再说”的惯性，及时向可信赖的人或专业机构求助远比独自硬扛更安全有效。"
      : "状态平稳期同样容易低估隐性慢性疲劳的累积，建议保留日常恢复与放松边界。",
  ];

  return {
    overview,
    dimensionAnalyses,
    crossDimensionLinks,
    strengths,
    potentialBlindSpots,
    realLifeManifestations: {
      learning:
        "近期若感到注意力难以集中或启动困难，优先将大任务拆成 15 分钟可完成的最小动作，减少“全有或全无”的自我苛责。",
      dailyLife:
        "优先守住睡眠时间、规律进食与每日 15–20 分钟户外光线接触，这三项基础生理锚点对情绪稳态影响最直接。",
      relationships:
        "不必等到“完全状态很好”才与人联络；向一位信任的朋友或家人简短表达“我最近有点累，想聊一会儿”往往能显著减轻孤独感。",
      communication:
        "在精力偏低阶段，适当降低不必要的社交应酬与即时回复焦虑，清晰礼貌地说明自己需要休息或延后处理。",
      decisionMaking:
        "在持续疲惫、高度焦虑或低落期，尽量暂缓不可逆的重大人生决定，先恢复睡眠与情绪基线后再评估选项。",
      stressCoping: isPhq9 || selfHarmFlag
        ? "如困扰持续超过两周、影响正常学习生活或出现任何自我伤害念头，请优先寻求专业心理科医生或拨打 12356 心理援助热线支持。"
        : "尝试把“无法控制的担忧”与“当下能做的一件小事”写在纸面区分开，辅以慢呼气呼吸练习降低即时生理唤醒。",
    },
    developmentSuggestions: [
      {
        target: selfHarmFlag || ratio >= 0.45 ? "及时获取专业与社会支持" : "情绪与压力日常监测",
        action:
          selfHarmFlag || ratio >= 0.45
            ? "尽快预约正规医院心理科/精神卫生中心或专业心理咨询师做面对面评估，并告知至少一位信任的亲友；随时可拨打全国心理援助热线 12356。"
            : "建议间隔 2–4 周在安静状态下复测一次，结合近期作息与事件记录观察趋势，而非纠结单次数字波动。",
      },
      {
        target: "低门槛生理恢复锚点",
        action:
          "本周先选 1 个最容易落地的微行动（如提前 30 分钟放下手机、午后散步 15 分钟或记录 3 项已完成的日常小事），先稳住精力底盘。",
      },
      {
        target: "减少信息过载与自我评判",
        action:
          "避免在网络上对号入座式检索症状标签；若持续感到困惑或消耗，专业面对面沟通比反复刷测试更能提供针对性帮助。",
      },
    ],
    scientificLimitations: `${input.interpretationScope} ${input.normativeNote} ${screening?.supportNotice ?? ""}`,
  };
}

function buildBigFiveFallback(
  input: AnalysisGenerationInput
): AIReportSections {
  const { rawSummary, dimensionScores } = input;
  const sorted = [...dimensionScores].sort(
    (a, b) => b.normalizedScore - a.normalizedScore
  );
  const top = sorted[0];
  const low = sorted[sorted.length - 1];
  const byCode = (code: string) =>
    dimensionScores.find((d) => d.code === code);

  const oDim = byCode("O");
  const cDim = byCode("C");
  const eDim = byCode("E");
  const aDim = byCode("A");
  const nDim = byCode("N");

  const summaryPairs = dimensionScores
    .map((d) => `${d.shortName} ${d.meanScore?.toFixed(2) ?? "—"}/5`)
    .join(" · ");

  const overview = `本次《${input.testTitle}》完成了全部 ${rawSummary.answeredCount}/${rawSummary.totalQuestions} 道 IPIP-50 自陈条目。五因素原始均值分别为：${summaryPairs}。从当前自我评价分布来看，「${top?.shortName}」（${top?.normalizedScore} 内部尺度）表现相对更为鲜明，而「${low?.shortName}」（${low?.normalizedScore} 内部尺度）处于较低一侧。需要说明：大五人格五个维度均无优劣对错之分，高低仅代表行为能量习惯在不同情境下的偏向；本站中文条目尚未完成跨文化等值验证，不输出人群百分位排名。`;

  const dimensionAnalyses = dimensionScores.map((dim) => ({
    dimensionCode: dim.code,
    dimensionName: dim.name,
    whatItSuggests: `本次 10 题均分为 ${dim.meanScore?.toFixed(2) ?? "—"} / 5.00（内部尺度 ${dim.normalizedScore}，${dim.levelLabel}）。${dim.interpretation}`,
    whatItDoesNotMean:
      "该得分仅反映当前阶段您对自己行为习惯的自我观察，不代表固定天赋上限、职场胜任力绝对预测或任何临床诊断结论。",
  }));

  const crossDimensionLinks: string[] = [
    `创新探索与执行落地的组合（开放性 ${oDim?.meanScore?.toFixed(2) ?? "—"} + 尽责性 ${cDim?.meanScore?.toFixed(2) ?? "—"}）：开放性影响创意发散与对新角度的好奇，尽责性决定目标拆解与按期收尾能力，二者的组合塑造了您完成学习与复杂项目的典型风格。`,
    `人际能量与协作温度（外向性 ${eDim?.meanScore?.toFixed(2) ?? "—"} + 宜人性 ${aDim?.meanScore?.toFixed(2) ?? "—"}）：外向性刻画主动社交与外部唤醒需求，宜人性刻画配合共情与规则协商倾向，二者共同决定您在团队里更偏向外放统筹还是安静支持。`,
    `情绪敏感度与日常压力缓冲（情绪敏感度 ${nDim?.meanScore?.toFixed(2) ?? "—"}）：无论处于平稳侧还是敏感侧，结合尽责性的事前准备习惯或宜人性的社会支持联络，都能建立稳健的情绪回血机制。`,
  ];

  const strengths = [
    `鲜明特质支点：「${top?.shortName}」（均分 ${top?.meanScore?.toFixed(2) ?? "—"}）是您日常行动中最容易自然调动的习惯资源。`,
    (cDim?.normalizedScore ?? 50) >= 60
      ? "目标与秩序锚点稳健：较高的尽责性有助于您在长周期任务中保持自我推进与兑现承诺。"
      : (oDim?.normalizedScore ?? 50) >= 60
        ? "概念联结与接纳度活跃：较高的开放性让您在面对变化和跨界议题时更易产生新视角。"
        : "特质分布具备调适空间：均衡型特质分布通常意味在不同任务要求间换挡的摩擦成本较低。",
    "完成了含正反向 50 题的平衡结构校验，能较客观地同时呈现“自身偏好的行动方式”与“情绪压力下的敏感特征”。",
  ];

  const potentialBlindSpots = [
    (nDim?.normalizedScore ?? 50) >= 65
      ? "当外界不确定性增加时，较高的情绪敏感度可能放大预期担忧与反复反刍，建议预先约定工作边界与恢复时段。"
      : (nDim?.normalizedScore ?? 50) <= 35
        ? "较低的情绪敏感度在压力下显得沉稳，但也需留意有时可能无意中低估身边高敏感伙伴的焦虑感受。"
        : "即使在日常平稳状态下，长期睡眠透支仍可能短暂拉高情绪波动，保持作息规律十分关键。",
    (cDim?.normalizedScore ?? 50) <= 40
      ? "尽责性偏低侧在面对枯燥繁琐的收尾文档或固定日程时易感拖延，借助轻量外在清单或同伴打卡会更轻松。"
      : "警惕任何极高倾向维度在极端场合下的“过度发挥”（如过度规划导致失灵或过度迁就导致委屈）。",
  ];

  return {
    overview,
    dimensionAnalyses,
    crossDimensionLinks,
    strengths,
    potentialBlindSpots,
    realLifeManifestations: {
      learning:
        (oDim?.normalizedScore ?? 50) >= 55
          ? "学习时容易被底层原理和跨学科启发吸引，建议先抓大框架再定期用结构化练习验证落地。"
          : "更适合清晰目标、步骤拆解与即时可验算的学习路径，一步一脚印推进最稳定。",
      dailyLife:
        (cDim?.normalizedScore ?? 50) >= 55
          ? "生活井然有序、预留缓冲时间时精力最好，注意给周末也留出适度“不按计划走的留白”。"
          : "喜欢灵活自由的生活节奏，把每天最关键的 1–2 件事固定在早晨完成即可显著减轻琐事内耗。",
      relationships:
        (aDim?.normalizedScore ?? 50) >= 55
          ? "相处中温和体谅、顾全大局，同时记得温和而坚定地表达自身不可退让的底线需求。"
          : "人际互动直截了当、边界清晰，在重要亲友关系中适度多加一句共情确认会让沟通更顺滑。",
      communication:
        (eDim?.normalizedScore ?? 50) >= 55
          ? "擅长当面热聊激活思路，跨风格协作时给偏内敛伙伴留出书面预读时间效果更好。"
          : "更擅长深度一对一对话或整理好想法后清晰输出，重要会议前准备 1–2 个锚点观点即可游刃有余。",
      decisionMaking:
        "重大决定时留意情绪敏感度与开放/尽责平衡：既避免在高压焦虑期仓促避险，也避免无限拖延收集信息。",
      stressCoping:
        "压力累积时各人信号不同（有的人表现为烦躁担忧，有的人表现为撤退或拖延）；尽早觉察自己的前兆信号并回归规律睡眠与轻运动最为有效。",
    },
    developmentSuggestions: [
      {
        target: "用光谱坐标看待特质组合",
        action:
          "将五维得分视作当前阶段的个人风格地形图，重点关注不同维度如何相互配合，而非纠结某一项高低。",
      },
      {
        target: "为低偏好或高消耗场景搭脚手架",
        action: `针对本次靠近边缘的「${low?.shortName}」或高压易感环节，用外部工具（提醒清单、番茄钟或信任伙伴反馈）替代纯靠意志力硬扛。`,
      },
      {
        target: "跨期纵向自我对照",
        action:
          "在工作环境或生活阶段发生明显变化后（如 3–6 个月后）可复测一次，借助个人中心对比图观察自身的稳定性与适应演化。",
      },
    ],
    scientificLimitations: `${input.interpretationScope} ${input.normativeNote} ${input.confidenceNote}`,
  };
}

export function generateDeterministicReport(
  input: AnalysisGenerationInput
): AIReportSections {
  if (input.testSlug === "cognitive" || input.rawSummary.category === "cognitive") {
    return buildCognitiveFallback(input);
  }
  if (input.testSlug === "mbti" || input.rawSummary.category === "mbti") {
    return buildMbtiFallback(input);
  }
  if (
    input.testSlug === "bigfive" ||
    input.rawSummary.category === "personality"
  ) {
    return buildBigFiveFallback(input);
  }
  if (
    input.rawSummary.screening ||
    input.rawSummary.category === "screening" ||
    input.testSlug === "phq9" ||
    input.testSlug === "gad7" ||
    input.testSlug === "pss"
  ) {
    return buildScreeningFallback(input);
  }
  return buildEqFallback(input);
}
