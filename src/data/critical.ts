// MindScope V2.0 — migrated from V1.2 (see tools/migrate-v12.py).
// Generated file: do not hand-edit; re-run the migration script.
import type { BankTest } from "../psychometrics/types";

export const CRITICAL_BANK: BankTest = {
  "slug": "critical",
  "category": "思维与认知",
  "v12Category": "批判性思维",
  "name": "批判性思维与决策",
  "enName": "Critical Thinking & Decision Making · 表现型任务",
  "typeLabel": "表现型任务（有参考答案）",
  "evidenceTier": "理论框架 + 自编题目 · 未经标准化验证",
  "ageMin": 14,
  "minutes": 12,
  "level": "advanced",
  "version": "v2.0.0",
  "purpose": "通过真实的小型论证、研究材料与决策情境，观察自己在识别推理漏洞、评估证据与概率判断上的实际表现。",
  "theory": "子维度设置参照批判性思维测量的常见成分（论证分析、证据评估、推理与决策），题目以研究情境、广告宣传与日常判断为材料。本题库为本站自编，未经过题目分析与标准化验证。",
  "limits": "每子维度仅 3 题，单个子维度的对错带有偶然性，请结合逐题解析看具体的推理环节。本测评不换算标准化分数，不提供人群排名。",
  "privacy": "匿名作答。答案只用于当场计分并生成报告，保存在当前页面会话内，不上传、不用于任何其他用途。",
  "scoring": "逐题正误判定（对=1，错=0）；报告总体正确率与各子维度答对题数，附逐题解析。",
  "dimensions": [
    {
      "key": "argue",
      "name": "论证识别",
      "group": null,
      "subConstructs": [],
      "description": "区分论据与结论、识别论证缺失的前提",
      "displayOrder": 0
    },
    {
      "key": "evidence",
      "name": "证据质量评估",
      "group": null,
      "subConstructs": [],
      "description": "比较实验、轶事、宣传材料等证据的说服力",
      "displayOrder": 1
    },
    {
      "key": "causal",
      "name": "相关与因果辨析",
      "group": null,
      "subConstructs": [],
      "description": "识别共同原因、混杂因素与因果误判",
      "displayOrder": 2
    },
    {
      "key": "prob",
      "name": "概率判断",
      "group": null,
      "subConstructs": [],
      "description": "独立事件、基础概率与概率语言的正确理解",
      "displayOrder": 3
    },
    {
      "key": "stat",
      "name": "统计推断",
      "group": null,
      "subConstructs": [],
      "description": "样本代表性、平均数的局限与选择偏差",
      "displayOrder": 4
    },
    {
      "key": "bias",
      "name": "认知偏差识别",
      "group": null,
      "subConstructs": [],
      "description": "确认偏误、沉没成本、光环效应等常见偏差",
      "displayOrder": 5
    },
    {
      "key": "cond",
      "name": "条件推理",
      "group": null,
      "subConstructs": [],
      "description": "必要条件、肯定后件等条件命题推理",
      "displayOrder": 6
    },
    {
      "key": "decision",
      "name": "不完整信息下的决策",
      "group": null,
      "subConstructs": [],
      "description": "关键不确定性识别、信息核实与基础率追问",
      "displayOrder": 7
    }
  ],
  "questions": [
    {
      "code": "CRIT-001",
      "dimension": "argue",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "「因为睡眠不足会降低注意力，而注意力下降容易出错，所以考前熬夜复习往往得不偿失。」\n这段话的结论是：",
      "options": [
        {
          "key": "a",
          "text": "睡眠不足会降低注意力"
        },
        {
          "key": "b",
          "text": "注意力下降容易出错"
        },
        {
          "key": "c",
          "text": "考前熬夜复习往往得不偿失"
        },
        {
          "key": "d",
          "text": "熬夜复习的人都会考差"
        }
      ],
      "answer": 2,
      "explanation": "前两句是理由（论据），最后一句是由理由支持的主张（结论）。注意结论是「往往得不偿失」，并不等于「都会考差」这种绝对化表述。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "论证识别：区分论据与结论；注意结论的限定词（「往往」≠「都会」）。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-002",
      "dimension": "argue",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "「这款手机销量最高，所以它质量最好。」\n这段论证缺失的关键前提是：",
      "options": [
        {
          "key": "a",
          "text": "这款手机价格最高"
        },
        {
          "key": "b",
          "text": "销量最高就意味着质量最好（销量与质量之间存在所假设的联系）"
        },
        {
          "key": "c",
          "text": "其他手机销量都不高"
        },
        {
          "key": "d",
          "text": "买这款手机的人很多"
        }
      ],
      "answer": 1,
      "explanation": "从「销量高」到「质量好」之间需要一座桥：销量与质量正相关这一未言明的前提。这个前提并不显然成立（销量还受价格、营销等影响），因此论证是有缺口的。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "论证识别：找出未言明的前提（销量与质量正相关这一假设）。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-003",
      "dimension": "argue",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "「他从不迟到，因为他每天提前二十分钟出门。」\n这段话中作为理由（论据）的是：",
      "options": [
        {
          "key": "a",
          "text": "他从不迟到"
        },
        {
          "key": "b",
          "text": "他每天提前二十分钟出门"
        },
        {
          "key": "c",
          "text": "他是一个守时的人"
        },
        {
          "key": "d",
          "text": "无法判断"
        }
      ],
      "answer": 1,
      "explanation": "「因为」之后的内容是论据，用来支持「他从不迟到」这一结论。识别论据与结论是分析任何论证的第一步。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "论证识别：区分论据与结论（「因为」引导的是论据）。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-004",
      "dimension": "evidence",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "要判断一种新教学方法是否真的有效，下列哪类证据最有说服力？",
      "options": [
        {
          "key": "a",
          "text": "一位名师的使用体验"
        },
        {
          "key": "b",
          "text": "把学生随机分组、设置对照组的实验结果"
        },
        {
          "key": "c",
          "text": "厂家发布的宣传材料"
        },
        {
          "key": "d",
          "text": "社交媒体上的好评数量"
        }
      ],
      "answer": 1,
      "explanation": "随机分组加对照组能最大限度排除学生基础、教师差异等混杂因素，是检验「方法本身是否有效」的较强证据。个人体验与宣传材料都无法排除替代解释。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "证据质量评估：随机分组对照是检验因果效应的较强设计。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-005",
      "dimension": "evidence",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "一位博主说：「我用了这款产品两周，皮肤明显变好了。」\n这属于哪类证据？",
      "options": [
        {
          "key": "a",
          "text": "随机对照实验"
        },
        {
          "key": "b",
          "text": "个人轶事证据，说服力有限"
        },
        {
          "key": "c",
          "text": "官方统计数据"
        },
        {
          "key": "d",
          "text": "同行评审研究"
        }
      ],
      "answer": 1,
      "explanation": "单个人的使用体验属于轶事证据：没有对照、没有基线，也无法排除自然恢复、同时使用的其他产品等因素，不能推广到他人。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "证据质量评估：轶事证据的局限（无对照、无基线、不可推广）。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-006",
      "dimension": "evidence",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "两项研究对同一问题得出相反结论。较合理的做法是：",
      "options": [
        {
          "key": "a",
          "text": "相信发表时间较新的那项"
        },
        {
          "key": "b",
          "text": "相信结论更符合自己原有看法的那项"
        },
        {
          "key": "c",
          "text": "比较两者的样本、方法与发表渠道的质量，再作判断"
        },
        {
          "key": "d",
          "text": "认为科学研究都不可信"
        }
      ],
      "answer": 2,
      "explanation": "结论冲突时，应比较研究质量：样本是否具代表性、设计能否排除混杂、是否经同行评审。发表时间与个人偏好都不是判断标准。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "证据质量评估：结论冲突时比较研究质量，而非发表时间或个人偏好。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-007",
      "dimension": "causal",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "统计发现：冰淇淋销量越高的月份，溺水事件也越多。\n对这一现象最合理的解释是：",
      "options": [
        {
          "key": "a",
          "text": "吃冰淇淋会导致溺水"
        },
        {
          "key": "b",
          "text": "溺水事件促进了冰淇淋销售"
        },
        {
          "key": "c",
          "text": "两者都受气温升高的影响（共同原因）"
        },
        {
          "key": "d",
          "text": "这纯粹是巧合，没有任何解释"
        }
      ],
      "answer": 2,
      "explanation": "气温升高同时增加吃冰淇淋的人数和下水游泳的人数，是典型的共同原因造成的虚假相关。相关关系本身不能告诉我们因果方向。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "相关与因果辨析：共同原因造成的虚假相关。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-008",
      "dimension": "causal",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "一项调查发现，养宠物的人平均更长寿。\n能否据此断定「养宠物导致长寿」？",
      "options": [
        {
          "key": "a",
          "text": "能，数据已经证明"
        },
        {
          "key": "b",
          "text": "不能：收入、生活方式、居住环境等混杂因素同样可以解释这一关联"
        },
        {
          "key": "c",
          "text": "不能，因为调查不可信"
        },
        {
          "key": "d",
          "text": "能，只要样本量足够大"
        }
      ],
      "answer": 1,
      "explanation": "观察性调查只能显示相关。养宠物者可能在收入、运动量、居住条件上系统不同，这些因素同样影响寿命。样本量再大也消除不了混杂。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "相关与因果辨析：观察性调查存在混杂变量，不能由相关断定因果。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-009",
      "dimension": "causal",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "「事件 A 总是在事件 B 之前发生，所以 A 是 B 的原因。」\n这一推理的问题在于：",
      "options": [
        {
          "key": "a",
          "text": "时间先后与因果毫无关系"
        },
        {
          "key": "b",
          "text": "时间先后只是因果的必要线索之一，还需要排除巧合与共同原因"
        },
        {
          "key": "c",
          "text": "只要 A 在 B 之前，推理就成立"
        },
        {
          "key": "d",
          "text": "因果关系无法被讨论"
        }
      ],
      "answer": 1,
      "explanation": "因在果先是因果的必要条件，但不是充分条件：先后相随也可能源于共同原因或周期性巧合（如公鸡打鸣与日出）。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "相关与因果辨析：时间先后是因果的必要条件而非充分条件。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-010",
      "dimension": "prob",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "抛一枚均匀硬币，前 5 次都是正面。\n第 6 次抛出反面的概率是：",
      "options": [
        {
          "key": "a",
          "text": "远大于 50%，因为该出反面了"
        },
        {
          "key": "b",
          "text": "远小于 50%，因为正面势头正盛"
        },
        {
          "key": "c",
          "text": "仍是 50%"
        },
        {
          "key": "d",
          "text": "无法计算"
        }
      ],
      "answer": 2,
      "explanation": "每次抛掷相互独立，硬币没有「记忆」。认为「该出反面了」是典型的赌徒谬误。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "概率判断：独立事件与赌徒谬误。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-011",
      "dimension": "prob",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "一个袋子里有 3 个红球、2 个蓝球，随机摸出一个。\n摸到红球的概率是：",
      "options": [
        {
          "key": "a",
          "text": "50%"
        },
        {
          "key": "b",
          "text": "60%"
        },
        {
          "key": "c",
          "text": "40%"
        },
        {
          "key": "d",
          "text": "33%"
        }
      ],
      "answer": 1,
      "explanation": "红球占总数的 3/5，即 60%。概率判断的基础是目标情形数占全部等可能情形数的比例。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "概率判断：等可能情形的比例计算。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-012",
      "dimension": "prob",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "天气预报说明天降水概率为 80%。下列理解正确的是：",
      "options": [
        {
          "key": "a",
          "text": "明天一定会下雨"
        },
        {
          "key": "b",
          "text": "明天有 80% 的时间在下雨"
        },
        {
          "key": "c",
          "text": "在与预报条件类似的情形中，约 80% 会下雨；不下雨仍有可能"
        },
        {
          "key": "d",
          "text": "80% 是预报员随口估计的"
        }
      ],
      "answer": 2,
      "explanation": "降水概率是频率意义上的可能性，不是确定性承诺，也不是「下雨时长占比」。80% 意味着仍有约 20% 的可能不下雨。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "概率判断：概率是频率意义上的可能性，非确定性承诺。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-013",
      "dimension": "stat",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "某调查只访问了学校门口随机拦下的 50 名学生，就推断「全市中学生普遍支持某政策」。\n这一推断最大的问题是：",
      "options": [
        {
          "key": "a",
          "text": "50 人太少，任何结论都不可能得出"
        },
        {
          "key": "b",
          "text": "样本来自单一地点、未经随机抽样，不具代表性"
        },
        {
          "key": "c",
          "text": "调查不应该在学校门口进行"
        },
        {
          "key": "d",
          "text": "中学生没有资格参与调查"
        }
      ],
      "answer": 1,
      "explanation": "关键问题不是人数本身，而是抽样方式：一所学校门口的学生不能代表全市不同学校、年级与背景的学生。样本量小会放大误差，但代表性缺失是更根本的缺陷。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "统计推断：抽样代表性比样本量本身更关键。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-014",
      "dimension": "stat",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "某班平均分 80 分。能否据此认为每位同学的成绩都在 80 分左右？",
      "options": [
        {
          "key": "a",
          "text": "能，平均分就是每个人的水平"
        },
        {
          "key": "b",
          "text": "不能：还需要看分数的分布与离散程度，平均数会掩盖差异"
        },
        {
          "key": "c",
          "text": "不能，因为平均分不可信"
        },
        {
          "key": "d",
          "text": "能，只要人数足够多"
        }
      ],
      "answer": 1,
      "explanation": "平均数只描述中心位置。若班里一半人 100 分、一半人 60 分，平均同样是 80 分。判断「是否都在 80 左右」必须看分布（如标准差、极差）。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "统计推断：平均数只描述中心位置，不能推断分布形态。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-015",
      "dimension": "stat",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "广告称：「使用本产品后，学生成绩平均提高了 20 分！」调查发现，使用组在开始使用前成绩就明显高于未使用组。\n最应质疑的是：",
      "options": [
        {
          "key": "a",
          "text": "广告的字体设计"
        },
        {
          "key": "b",
          "text": "20 分这个数字是否整数"
        },
        {
          "key": "c",
          "text": "两组起点不同（选择偏差）就足以解释成绩差距，未必是产品的作用"
        },
        {
          "key": "d",
          "text": "学生是否喜欢这个产品"
        }
      ],
      "answer": 2,
      "explanation": "起点不同意味着两组本来就不可比，提高幅度可能只是原有差异的延续。没有可比的起点，任何「效果」都无法归因于产品。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "统计推断：组间起点不可比时效果无法归因（基线差异）。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-016",
      "dimension": "bias",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "小明坚信某位球员最强，只记得他表现出色的比赛，对他的失误视而不见。\n这属于：",
      "options": [
        {
          "key": "a",
          "text": "确认偏误（只寻找和记住支持自己观点的信息）"
        },
        {
          "key": "b",
          "text": "沉没成本谬误"
        },
        {
          "key": "c",
          "text": "从众效应"
        },
        {
          "key": "d",
          "text": "基本归因错误"
        }
      ],
      "answer": 0,
      "explanation": "确认偏误指倾向于搜集、解读和回忆支持既有信念的信息。它在日常判断、新闻阅读与人际评价中都非常常见。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "认知偏差识别：确认偏误。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-017",
      "dimension": "bias",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "因为一款学习软件请了知名学者代言，你便觉得它教学质量一定很好。\n这里起作用的主要是：",
      "options": [
        {
          "key": "a",
          "text": "确认偏误"
        },
        {
          "key": "b",
          "text": "沉没成本谬误"
        },
        {
          "key": "c",
          "text": "权威/光环效应（用代言人的光环代替对产品本身的评估）"
        },
        {
          "key": "d",
          "text": "可得性偏差"
        }
      ],
      "answer": 2,
      "explanation": "代言人的声望与产品质量是两回事。用「谁在推荐」代替「证据如何」，是权威与光环效应的典型表现。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "认知偏差识别：权威与光环效应。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-018",
      "dimension": "bias",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "一个项目已经投入很多钱，尽管前景明显不好，负责人仍坚持继续投入，理由是「都花了这么多了，不能白费」。\n这属于：",
      "options": [
        {
          "key": "a",
          "text": "确认偏误"
        },
        {
          "key": "b",
          "text": "沉没成本谬误（把已无法收回的投入当作继续的理由）"
        },
        {
          "key": "c",
          "text": "锚定效应"
        },
        {
          "key": "d",
          "text": "后视偏误"
        }
      ],
      "answer": 1,
      "explanation": "已投入的成本无法收回，不应影响面向未来的决策；继续与否只应取决于未来的收益与成本。「不能白费」正是沉没成本谬误的核心句式。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "认知偏差识别：沉没成本谬误。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-019",
      "dimension": "cond",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "规定：「只有努力，才能成功。」已知小王成功了。\n按这一规定，可以推出：",
      "options": [
        {
          "key": "a",
          "text": "小王努力过（努力是成功的必要条件）"
        },
        {
          "key": "b",
          "text": "努力的人都会成功"
        },
        {
          "key": "c",
          "text": "小王的成功与努力无关"
        },
        {
          "key": "d",
          "text": "无法推出任何结论"
        }
      ],
      "answer": 0,
      "explanation": "「只有努力才成功」等值于「成功 → 努力」。小王成功，可推出他努力过；但努力只是必要条件，不保证成功。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "条件推理：必要条件（「只有…才…」等值于成功→努力）。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-020",
      "dimension": "cond",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "规定：「如果发烧，就要请假休息。」已知小李今天请假了。\n可以推出：",
      "options": [
        {
          "key": "a",
          "text": "小李一定发烧了"
        },
        {
          "key": "b",
          "text": "小李一定没有发烧"
        },
        {
          "key": "c",
          "text": "无法确定小李是否发烧（请假可能有其他原因）"
        },
        {
          "key": "d",
          "text": "请假与发烧无关"
        }
      ],
      "answer": 2,
      "explanation": "由「发烧 → 请假」和「请假」推不出「发烧」，这是肯定后件的无效推理：请假还可能因为家事、比赛等其他原因。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "条件推理：肯定后件是无效推理。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-021",
      "dimension": "cond",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "已知：所有参赛者都签署了承诺书。小赵没有签署承诺书。\n可以推出：",
      "options": [
        {
          "key": "a",
          "text": "小赵是参赛者"
        },
        {
          "key": "b",
          "text": "小赵不是参赛者"
        },
        {
          "key": "c",
          "text": "小赵签了但丢失了"
        },
        {
          "key": "d",
          "text": "无法推出任何结论"
        }
      ],
      "answer": 1,
      "explanation": "参赛者 → 签署承诺书；小赵未签署，由否定后件可推出他不是参赛者。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "条件推理：否定后件的有效推理。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-022",
      "dimension": "decision",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "在信息不足、又必须做决定时，下列哪种做法更稳健？",
      "options": [
        {
          "key": "a",
          "text": "凭第一感觉立刻决定，避免纠结"
        },
        {
          "key": "b",
          "text": "先找出哪一两条信息最可能改变决定，优先收集它们再作决定"
        },
        {
          "key": "c",
          "text": "把决定推给别人"
        },
        {
          "key": "d",
          "text": "等待全部信息齐全再说，哪怕错过时机"
        }
      ],
      "answer": 1,
      "explanation": "信息永远不可能齐全。稳健的做法是识别「关键不确定性」——那些一旦明确就足以改变选择的信息——优先消除它，其余不确定性用留余量的方式应对。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "不完整信息下的决策：优先消除关键不确定性。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-023",
      "dimension": "decision",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "看到一条来源不明的消息，内容耸动，朋友催你转发。较合理的处理是：",
      "options": [
        {
          "key": "a",
          "text": "先转发再说，错了再删"
        },
        {
          "key": "b",
          "text": "看转发量，转发多就说明是真的"
        },
        {
          "key": "c",
          "text": "先核实来源与关键事实，核实不了就不转发"
        },
        {
          "key": "d",
          "text": "只要不涉及自己就可以转发"
        }
      ],
      "answer": 2,
      "explanation": "转发量与真实性无关。在无法核实时不转发，是成本最低、责任最清晰的做法；转发后再删除也无法收回已经造成的影响。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "不完整信息下的决策：无法核实时不转发；转发量与真实性无关。无逐题文献来源。",
      "reviewStatus": "reviewed"
    },
    {
      "code": "CRIT-024",
      "dimension": "decision",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "体检报告显示某项指标「异常」，但医生尚未说明这种异常在健康人中出现的比例。\n在做进一步决定前，最应追问的是：",
      "options": [
        {
          "key": "a",
          "text": "检查设备的品牌"
        },
        {
          "key": "b",
          "text": "这种异常在健康人群中出现的比例（误报的可能性）"
        },
        {
          "key": "c",
          "text": "其他人的检查结果"
        },
        {
          "key": "d",
          "text": "检查一共花了多少钱"
        }
      ],
      "answer": 1,
      "explanation": "判断「异常」的含义必须知道基础率：若该指标在健康人中也常异常，单次异常的提示意义就有限。忽略基础率是医疗与日常决策中常见的误判来源。",
      "source": "本站自编 · 批判性思维与决策（表现型任务）",
      "designBasis": "不完整信息下的决策：基础率对判断「异常」含义的影响。无逐题文献来源。",
      "reviewStatus": "reviewed"
    }
  ],
  "scoringConfig": {
    "note": "表现型任务：有正确答案与解析；每子维度仅 3 题。"
  }
};
