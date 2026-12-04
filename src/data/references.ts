// MindScope V2.0 — literature + construct blueprints migrated from V1.2.
// No reliability / validity / norm figures are invented: untested fields
// in BLUEPRINTS already read "未测试（暂无样本数据）" in V1.2 and are kept verbatim.
import type { BankReference, BankBlueprint } from "../psychometrics/types";

export const REFERENCES: BankReference[] = [
  {
    "title": "The development of markers for the Big-Five factor structure",
    "authors": "Goldberg, L. R.",
    "year": 1992,
    "src": "Psychological Assessment, 4(1), 26–42",
    "link": "https://doi.org/10.1037/1040-3590.4.1.26",
    "note": "提出以因子标记条目测量五因素，是 IPIP 大五条目的源头研究之一。本站大五条目即源于这一传统。",
    "tests": [
      "bigfive"
    ]
  },
  {
    "title": "The International Personality Item Pool and the future of public-domain personality measures",
    "authors": "Goldberg, L. R., Johnson, J. A., Eber, H. W., et al.",
    "year": 2006,
    "src": "Journal of Research in Personality, 40(1), 84–96",
    "link": "https://doi.org/10.1016/j.jrp.2005.08.007",
    "note": "介绍 IPIP 公共领域题库的建设与使用。IPIP 条目与评分键见官网：https://ipip.ori.org/（含 Big-Five Factor Markers 50 题页面与评分键页面）。",
    "tests": [
      "bigfive"
    ]
  },
  {
    "title": "Standards for Educational and Psychological Testing",
    "authors": "American Educational Research Association, American Psychological Association, & National Council on Measurement in Education",
    "year": 2014,
    "src": "AERA 出版",
    "link": "https://www.apa.org/science/programs/testing/standards",
    "note": "心理与教育测验的开发、施测与解释的行业标准。本站「未建立常模不展示百分位」「翻译版本需重新验证」等原则即源于此标准。",
    "tests": [
      "cognitive",
      "bigfive",
      "mbti",
      "eq",
      "self",
      "hexaco",
      "riasec",
      "values",
      "critical",
      "learning",
      "phq9",
      "gad7",
      "pss"
    ]
  },
  {
    "title": "ITC Guidelines for Translating and Adapting Tests (Second Edition)",
    "authors": "International Test Commission",
    "year": 2017,
    "src": "International Test Commission",
    "link": "https://www.intestcom.org/page/16",
    "note": "测验翻译与改编的国际指南，规定翻译—回译、等值性检验等程序。本站大五中文译写未完成这些程序，故明确标记为非标准化译写。",
    "tests": [
      "bigfive"
    ]
  },
  {
    "title": "Emotional intelligence: New ability or eclectic traits?",
    "authors": "Mayer, J. D., Salovey, P., & Caruso, D. R.",
    "year": 2008,
    "src": "American Psychologist, 63(6), 503–517",
    "link": "https://doi.org/10.1037/0003-066X.63.6.503",
    "note": "阐述情绪智力四分支能力模型。正式能力测验 MSCEIT 介绍见 Emotion Intelligence Consortium：https://www.eiconsortium.org/measures/msceit.html ——本站未使用其材料。",
    "tests": [
      "eq"
    ]
  },
  {
    "title": "Working memory",
    "authors": "Baddeley, A. D.",
    "year": 1992,
    "src": "Science, 255(5044), 556–559",
    "link": "https://doi.org/10.1126/science.1736359",
    "note": "工作记忆模型的经典综述。本站认知题库区分「短时保持」与「保持+加工」任务的依据。",
    "tests": [
      "cognitive"
    ]
  },
  {
    "title": "Stress, Appraisal, and Coping",
    "authors": "Lazarus, R. S., & Folkman, S.",
    "year": 1984,
    "src": "Springer Publishing",
    "link": "",
    "note": "压力与应对的交易模型专著。本站心理探索模块「压力应对」主题的理论参照。",
    "tests": [
      "self"
    ]
  },
  {
    "title": "Revised NEO Personality Inventory (NEO-PI-R) and NEO Five-Factor Inventory",
    "authors": "Costa, P. T., Jr., & McCrae, R. R.",
    "year": 1992,
    "src": "Psychological Assessment Resources",
    "link": "",
    "note": "五因素模型代表性量表手册。本站仅将其列为理论来源，未使用其受版权保护的条目。",
    "tests": [
      "bigfive"
    ]
  },
  {
  "title": "The PHQ-9: validity of a brief depression severity measure",
  "authors": "Kroenke K, Spitzer RL, Williams JBW",
  "year": 2001,
  "src": "J Gen Intern Med, 16(9), 606–613",
  "link": "https://doi.org/10.1046/j.1525-1497.2001.016009606.x",
  "note": "PHQ-9 的原始验证论文与分界来源：9 条目抑郁严重程度筛查量表，常用提示分界为 5 / 10 / 15 / 20。",
  "tests": [
    "phq9"
  ]
},
{
  "title": "A brief measure for assessing generalized anxiety disorder: the GAD-7",
  "authors": "Spitzer RL, Kroenke K, Williams JBW, Löwe B",
  "year": 2006,
  "src": "Arch Intern Med, 166(10), 1092–1097",
  "link": "https://doi.org/10.1001/archinte.166.10.1092",
  "note": "GAD-7 的原始验证论文与分界来源：7 条目广泛性焦虑筛查量表，常用提示分界为 5 / 10 / 15。",
  "tests": [
    "gad7"
  ]
},
{
  "title": "A global measure of perceived stress",
  "authors": "Cohen S, Kamarck T, Mermelstein R",
  "year": 1983,
  "src": "J Health Soc Behav, 24(4), 385–396",
  "link": "https://doi.org/10.2307/2136404",
  "note": "PSS-10 的原始论文：测量个体对生活中不可预测、不可控与超负荷事件的主观压力感受；该量表没有公认的临床分界，只报告总分。",
  "tests": [
    "pss"
  ]
}
];

export const BLUEPRINTS: BankBlueprint[] = [
  {
    "test": "cognitive",
    "construct": "流体推理与工作记忆等认知任务表现（非智力诊断）",
    "sub": "8 个任务维度；工作记忆内再分短时保持与工作记忆操作两类子任务",
    "method": "表现型任务，逐题正误判定",
    "mapping": "题库逐题标注 dimension / subDimension（kind）/ difficulty / 设计依据",
    "scoring": "答对 1 分；报告正确率、维度答对数、难度层级正确率与记忆子任务分组",
    "expected": "描述本次作答在不同任务类型上的相对表现",
    "forbidden": "不得换算 IQ、不得给出百分位或人群排名、不得用于选拔分流",
    "analysis": "题目难度指数 / 区分度 / 选项分布 / 题目—总分相关：未测试（暂无样本数据）",
    "reliability": "Cronbach's Alpha / McDonald's Omega / 重测信度 / EFA / CFA / 测量不变性：未测试（暂无样本数据）",
    "youth": "面向 14 岁以上设计；未做分年龄段适用性验证；阅读难度为中学高年级一般水平（设计估计，未实测）"
  },
  {
    "test": "bigfive",
    "construct": "五因素人格特质（自陈倾向）",
    "sub": "O / C / E / A / N 五维，每维 10 题",
    "method": "李克特 5 点自陈，按 IPIP 官方评分键计分（含反向项目）",
    "mapping": "条目与评分键与 IPIP Big-Five Factor Markers 50 题官方键一致；简体中文为本站译写",
    "scoring": "反向题按 6 − 原始分翻转；报告原始总分（10–50）与均分（1–5）",
    "expected": "描述自陈的人格倾向与维度组合",
    "forbidden": "不得把英文版信效度当作本译写版的实测结果；不得用成人常模解释青少年结果",
    "analysis": "项目分析 / 反向题表现 / 维度结构：未测试（暂无样本数据）",
    "reliability": "本译写版 Alpha / Omega / 重测 / 因子结构：未测试（暂无样本数据）",
    "youth": "原始研究主要面向成人；青少年使用属超出原验证范围，结果需谨慎解读"
  },
  {
    "test": "mbti",
    "construct": "四组偏好倾向（探索性）",
    "sub": "EI / SN / TF / JP，每维 9 题",
    "method": "情境二选一 + 「看情况」中间选项（两端各 0.5）",
    "mapping": "本站自编情境题，逐题标注维度与两端偏好",
    "scoring": "逐维加权比例；45%–55% 显示无明显偏好，不强行定型",
    "expected": "作为自我观察的起点，呈现连续倾向",
    "forbidden": "不得描述为经过科学验证的固定人格分类；不得用于诊断、招聘或分流",
    "analysis": "未测试（暂无样本数据）",
    "reliability": "未测试（暂无样本数据）",
    "youth": "面向 14 岁以上设计；未做年龄适用性验证"
  },
  {
    "test": "eq",
    "construct": "情绪情境判断、情绪自我报告与共情倾向（探索性）",
    "sub": "情境任务四分支（识别/促进/理解/管理）；自我报告四维；共情两成分（观点采择=认知共情，情绪共鸣=情感共情）",
    "method": "情境判断（开发者参考赋分 0–3）+ 李克特自陈，三部分独立呈现",
    "mapping": "情境题逐题标注 Mayer–Salovey 分支；自评题逐题标注维度",
    "scoring": "三部分独立计分、独立图表、独立刻度；不合成总分",
    "expected": "作为情绪理解的练习与自我观察线索",
    "forbidden": "情境选择不等于实际能力；无专家共识或评分验证前不得给出标准化能力得分；不得输出 EQ 分数",
    "analysis": "未测试（暂无样本数据）",
    "reliability": "未测试（暂无样本数据）",
    "youth": "面向 14 岁以上设计；未做年龄适用性验证"
  },
  {
    "test": "self",
    "construct": "压力应对、自我认知、人际交往、学习与思维的自我反思",
    "sub": "4 主题 × 4 子构念，每子构念 3 题（V1.2 起）",
    "method": "李克特 5 点自陈（含反向题）",
    "mapping": "逐题标注主题与子构念；子构念题量 <2 时只展示原始回答（本版各子构念均为 3 题）",
    "scoring": "按主题与子构念计算均分；不合成总分、不生成心理指数",
    "expected": "呈现作答模式，作为自我反思材料",
    "forbidden": "不进行精神心理疾病诊断；不得把均分低解释为心理问题",
    "analysis": "未测试（暂无样本数据）",
    "reliability": "未测试（暂无样本数据）",
    "youth": "面向 14 岁以上设计；未做年龄适用性验证"
  },
  {
    "test": "hexaco",
    "construct": "HEXACO 六因素人格倾向（探索性自编）",
    "sub": "H 诚实—谦逊 / Em 情绪性 / X 外向性 / A 宜人性 / C 尽责性 / O 经验开放性，每维 4 题",
    "method": "李克特 5 点自陈（含反向题）",
    "mapping": "本站依据 HEXACO 模型维度定义独立编写，未使用官方量表条目（官方条目使用受版本与授权条件约束）",
    "scoring": "反向题翻转后按维度计算原始总分（4–20）与均分（1–5）",
    "expected": "提供与大五不同的人格观察视角（尤其诚实—谦逊维度）",
    "forbidden": "不得称为官方 HEXACO-PI-R 结果；不得声称信效度已验证；HEXACO 与大五不是替代关系",
    "analysis": "未测试（暂无样本数据）",
    "reliability": "未测试（暂无样本数据）",
    "youth": "面向 14 岁以上设计；未做年龄适用性验证"
  },
  {
    "test": "riasec",
    "construct": "Holland RIASEC 职业兴趣倾向",
    "sub": "R / I / A / S / E / C 六维，每维 5 题",
    "method": "李克特 5 点兴趣自陈",
    "mapping": "本站依据 Holland 类型定义独立编写活动条目；不是 O*NET Interest Profiler 官方题目（官方 Mini-IP 为 30 题，其使用受 O*NET 条款约束）",
    "scoring": "按维度计算原始总分（5–25）与均分；报告排序与前三位兴趣组合代码",
    "expected": "提供活动偏好图谱与专业/职业探索方向的参考",
    "forbidden": "兴趣倾向不等于职业能力，不得直接推断职业适配度或未来成就",
    "analysis": "未测试（暂无样本数据）",
    "reliability": "未测试（暂无样本数据）",
    "youth": "面向 14 岁以上设计；兴趣在青少年期仍在发展，结果仅供探索参考"
  },
  {
    "test": "values",
    "construct": "个人价值观取向（探索性）",
    "sub": "自主 / 成就 / 安全 / 关怀 / 公平 / 开放 / 传统与遵循规则，共 7 个取向，每维 3 题",
    "method": "李克特 5 点重要性自陈",
    "mapping": "本站依据 Schwartz 基本价值观理论的价值类型独立编写",
    "scoring": "按取向计算均分并排序；只呈现相对排序",
    "expected": "帮助梳理自己在冲突情境中更看重什么",
    "forbidden": "不得把某种价值观排列描述为更高级或更正确；不得据此推断政治、宗教等敏感身份",
    "analysis": "未测试（暂无样本数据）",
    "reliability": "未测试（暂无样本数据）",
    "youth": "面向 14 岁以上设计；价值观仍在形成期，结果仅供反思"
  },
  {
    "test": "critical",
    "construct": "批判性思维与决策的表现型能力（练习）",
    "sub": "论证识别 / 证据质量评估 / 相关与因果辨析 / 概率判断 / 统计推断 / 认知偏差识别 / 条件推理 / 不完整信息下的决策，每维 3 题",
    "method": "表现型任务，逐题正误判定，附解析",
    "mapping": "逐题标注子维度、参考答案与解析、设计依据",
    "scoring": "答对 1 分；报告正确率与各子维度答对数",
    "expected": "描述本次作答在不同分析任务上的相对表现",
    "forbidden": "不得换算为标准化批判性思维分数或人群排名",
    "analysis": "题目难度指数 / 区分度：未测试（暂无样本数据）",
    "reliability": "未测试（暂无样本数据）",
    "youth": "面向 14 岁以上设计；未做年龄适用性验证"
  },
  {
    "test": "learning",
    "construct": "学习策略与元认知（表现任务 + 自我报告）",
    "sub": "表现任务：计划制定 / 过程监控 / 理解检查 / 反思纠错；自我报告：主动回忆 / 自我调节 / 目标管理 / 信息整合",
    "method": "情境选择任务（有参考答案）+ 李克特自陈，两部分独立呈现",
    "mapping": "逐题标注部分与子维度；不使用视觉/听觉/动觉型等缺乏充分支持的学习风格标签",
    "scoring": "任务部分报告正确率；自评部分报告均分；两部分不合成总分",
    "expected": "区分「知道有效的学习方法」与「自评实际做到的程度」",
    "forbidden": "自我评价不得直接视为实际学习能力；不得生成学习风格类型标签",
    "analysis": "未测试（暂无样本数据）",
    "reliability": "未测试（暂无样本数据）",
    "youth": "面向 14 岁以上设计；情境取材于中学生日常学习"
  },
  {
  "test": "phq9",
  "construct": "过去两周内抑郁相关体验出现的频率（筛查自评，非诊断）",
  "sub": "单维度：抑郁情绪，9 题",
  "method": "李克特 4 点频率自陈（0–3），回顾过去两周",
  "mapping": "9 条目对应抑郁的 9 组核心表现；逐题标注维度 depression",
  "scoring": "每题按频率计 0–3 分，总分 0–27 分；5 / 10 / 15 / 20 为文献常用提示分界，仅提示是否值得进一步关注",
  "expected": "描述过去两周内抑郁相关体验出现的频率，作为自我觉察的起点",
  "forbidden": "筛查不是诊断；不得确诊抑郁症，不得排除抑郁症；不得作诊断分级",
  "analysis": "未测试（暂无样本数据）",
  "reliability": "未测试（暂无样本数据）",
  "youth": "面向 14 岁以上设计；未做分年龄段适用性验证；本站使用量表原题的中文转写，未做本地化信效度验证"
},
{
  "test": "gad7",
  "construct": "过去两周内焦虑相关体验出现的频率（筛查自评，非诊断）",
  "sub": "单维度：焦虑情绪，7 题",
  "method": "李克特 4 点频率自陈（0–3），回顾过去两周",
  "mapping": "7 条目对应广泛性焦虑的核心表现；逐题标注维度 anxiety",
  "scoring": "每题按频率计 0–3 分，总分 0–21 分；5 / 10 / 15 为文献常用提示分界，仅提示是否值得进一步关注",
  "expected": "描述过去两周内焦虑相关体验出现的频率，作为自我觉察的起点",
  "forbidden": "筛查不是诊断；不得确诊焦虑障碍，不得排除焦虑障碍；不得作诊断分级",
  "analysis": "未测试（暂无样本数据）",
  "reliability": "未测试（暂无样本数据）",
  "youth": "面向 14 岁以上设计；未做分年龄段适用性验证；本站使用量表原题的中文转写，未做本地化信效度验证"
},
{
  "test": "pss",
  "construct": "过去一个月内自我感受到的压力程度（自评，非诊断）",
  "sub": "单维度：压力感受，10 题（含 4 道反向题）",
  "method": "李克特 5 点频率自陈（0–4），回顾过去一个月；反向题已反向计分",
  "mapping": "10 条目测量对不可预测、不可控与超负荷事件的主观感受；逐题标注维度 stress",
  "scoring": "每题计 0–4 分（反向题已反向处理），总分 0–40 分；无公认分界，只报告总分与逐题作答",
  "expected": "描述过去一个月内自我感受到的压力程度，作为自我觉察的参考",
  "forbidden": "自评不是诊断；不得确诊、不得排除任何疾病；总分无公认分界，不得划分轻重等级",
  "analysis": "未测试（暂无样本数据）",
  "reliability": "未测试（暂无样本数据）",
  "youth": "面向 14 岁以上设计；未做分年龄段适用性验证；本站使用量表原题的中文转写，未做本地化信效度验证"
}
];
