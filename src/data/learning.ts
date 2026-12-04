// MindScope V2.0 — migrated from V1.2 (see tools/migrate-v12.py).
// Generated file: do not hand-edit; re-run the migration script.
import type { BankTest } from "../psychometrics/types";

export const LEARNING_BANK: BankTest = {
  "slug": "learning",
  "category": "思维与认知",
  "v12Category": "学习策略",
  "name": "学习策略与元认知",
  "enName": "Learning Strategies & Metacognition",
  "typeLabel": "表现任务 + 自我报告（两部分独立呈现）",
  "evidenceTier": "理论框架 + 自编题目 · 探索性 · 两部分独立呈现",
  "ageMin": 14,
  "minutes": 9,
  "level": "standard",
  "version": "v2.0.0",
  "purpose": "区分两件事：你是否知道哪些学习方法更有效（情境任务），以及你自评自己实际做到的程度（自我报告）——两者经常不一致，需要分开看。",
  "theory": "内容依据自我调节学习与元认知研究（计划—监控—反思循环）以及学习科学中证据较多的策略（主动回忆、提取练习、用自己的话讲解检验理解等）。本站不采用视觉型/听觉型/动觉型等固定学习风格标签：这类标签缺乏充分的实证支持。",
  "limits": "情境任务的参考答案依据学习研究的一般结论设定，未经专家共识程序验证；自我报告反映自我认知，可能偏高或偏低。两部分独立呈现，不合成总分，也不生成学习风格类型。",
  "privacy": "匿名作答。答案只用于当场计分并生成报告，保存在当前页面会话内，不上传、不用于任何其他用途。",
  "scoring": "情境任务逐题正误判定，报告各子维度答对数；自我报告按李克特 5 点计算各维度均分。两部分独立呈现。",
  "dimensions": [
    {
      "key": "plan",
      "name": "学习计划制定",
      "group": "情境任务",
      "subConstructs": [],
      "description": "把目标拆解为可执行步骤并预留缓冲",
      "displayOrder": 0
    },
    {
      "key": "monitor",
      "name": "学习过程监控",
      "group": "情境任务",
      "subConstructs": [],
      "description": "在学习过程中检查自己的实际状态",
      "displayOrder": 1
    },
    {
      "key": "check",
      "name": "知识理解检查",
      "group": "情境任务",
      "subConstructs": [],
      "description": "用讲解、复述与独立变式检验理解",
      "displayOrder": 2
    },
    {
      "key": "reflect",
      "name": "反思与纠错",
      "group": "情境任务",
      "subConstructs": [],
      "description": "按错因分类复盘，把归因落在可调整因素上",
      "displayOrder": 3
    },
    {
      "key": "recall",
      "name": "主动回忆",
      "group": "自我报告",
      "subConstructs": [],
      "description": "自评使用回忆与自测复习的频率",
      "displayOrder": 4
    },
    {
      "key": "selfreg",
      "name": "自我调节",
      "group": "自我报告",
      "subConstructs": [],
      "description": "自评在状态波动与拖延时的调节做法",
      "displayOrder": 5
    },
    {
      "key": "goal",
      "name": "目标管理",
      "group": "自我报告",
      "subConstructs": [],
      "description": "自评目标拆解与优先级管理",
      "displayOrder": 6
    },
    {
      "key": "integrate",
      "name": "信息整合",
      "group": "自我报告",
      "subConstructs": [],
      "description": "自评联系新旧知识、用自己的话整理与查证",
      "displayOrder": 7
    }
  ],
  "questions": [
    {
      "code": "LEARN-001",
      "dimension": "plan",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "距离考试还有两周，需要复习五章内容。下列哪种计划更合理？",
      "options": [
        {
          "key": "a",
          "text": "把五章平均拆分到每天，并留出 1–2 天机动时间应对未完成部分"
        },
        {
          "key": "b",
          "text": "先玩一周，最后一周集中复习"
        },
        {
          "key": "c",
          "text": "不做计划，学到哪算哪"
        },
        {
          "key": "d",
          "text": "把计划排满到每天最后一分钟，不留空隙"
        }
      ],
      "answer": 0,
      "explanation": "可执行的计划需要两个要素：把总任务拆到每一天（降低启动难度），以及预留机动时间（计划必然会被意外打断，没有缓冲的计划第一次落后就会整体崩溃）。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-002",
      "dimension": "plan",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "下列哪种目标设定最容易真正执行？",
      "options": [
        {
          "key": "a",
          "text": "「我要努力学好数学」"
        },
        {
          "key": "b",
          "text": "「今晚 8 点到 8 点 40 分，做完第 3 章的课后习题」"
        },
        {
          "key": "c",
          "text": "「这次考试一定要进步」"
        },
        {
          "key": "d",
          "text": "「我要养成爱学习的习惯」"
        }
      ],
      "answer": 1,
      "explanation": "具体到时间、内容与完成标准的目标可以直接转化为行动；「努力」「进步」这类目标没有说明现在要做什么，往往停留在愿望层面。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-003",
      "dimension": "plan",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "学习计划执行两天后发现进度落后了。较好的处理是：",
      "options": [
        {
          "key": "a",
          "text": "彻底放弃计划，恢复自由安排"
        },
        {
          "key": "b",
          "text": "分析落后的原因（任务估时不准？被打断？），据此调整计划"
        },
        {
          "key": "c",
          "text": "把落下的任务全部堆到今晚熬夜补完"
        },
        {
          "key": "d",
          "text": "假装没落后，继续按原计划走"
        }
      ],
      "answer": 1,
      "explanation": "落后是计划的反馈信号而非失败本身。先定位原因再调整估时或任务量，计划才能持续；硬赶和放弃都会让计划失去作用。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-004",
      "dimension": "monitor",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "下列哪种做法属于「学习过程监控」？",
      "options": [
        {
          "key": "a",
          "text": "学完一章后停下来，检查自己能复述出多少要点"
        },
        {
          "key": "b",
          "text": "把课本从头到尾再看一遍"
        },
        {
          "key": "c",
          "text": "在书上划满荧光线"
        },
        {
          "key": "d",
          "text": "记录今天一共学了几个小时"
        }
      ],
      "answer": 0,
      "explanation": "监控的核心是检查「理解与记忆的实际状态」，而不是学习时长或笔记形式。能复述多少，是对当前掌握程度的直接检验。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-005",
      "dimension": "monitor",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "发现自己看书时频繁走神。较好的应对是：",
      "options": [
        {
          "key": "a",
          "text": "责备自己不专心，然后继续硬看"
        },
        {
          "key": "b",
          "text": "记录走神的原因（困了？手机在响？内容太难？），并针对原因调整环境或节奏"
        },
        {
          "key": "c",
          "text": "换一本更简单的书"
        },
        {
          "key": "d",
          "text": "把走神的时间双倍补回来"
        }
      ],
      "answer": 1,
      "explanation": "走神是状态信号。先识别原因再对症处理（休息、移除干扰、降低难度台阶），比意志力硬撑更有效，也属于元认知监控的一部分。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-006",
      "dimension": "monitor",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "判断自己是否在「假装学习」（看起来在学、其实没学进去），较可靠的信号是：",
      "options": [
        {
          "key": "a",
          "text": "学习时心情是否愉快"
        },
        {
          "key": "b",
          "text": "合上书后，能否说出刚才学了什么"
        },
        {
          "key": "c",
          "text": "笔记是否工整"
        },
        {
          "key": "d",
          "text": "学习时长是否达标"
        }
      ],
      "answer": 1,
      "explanation": "能否在不看材料的情况下提取出内容，是检验学习是否发生的直接标准。时长、笔记外观与心情都可能与真实掌握程度脱节。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-007",
      "dimension": "check",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "检验自己是否真正理解了一个概念，最好的方法是：",
      "options": [
        {
          "key": "a",
          "text": "把定义再默读三遍"
        },
        {
          "key": "b",
          "text": "用自己的话把这个概念讲给别人听（或写出来），看能否讲通"
        },
        {
          "key": "c",
          "text": "把概念抄写到笔记本上"
        },
        {
          "key": "d",
          "text": "做一道与例题完全相同的题"
        }
      ],
      "answer": 1,
      "explanation": "用自己的话讲解（费曼式检验）会暴露理解中的断点：讲不通的地方就是没懂的地方。默读和抄写只能带来熟悉感，熟悉感常被误认为理解。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-008",
      "dimension": "check",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "做练习题全部做对，但都是照着例题一步步套出来的。这说明：",
      "options": [
        {
          "key": "a",
          "text": "已经完全掌握了"
        },
        {
          "key": "b",
          "text": "可能只是模仿步骤，理解尚未经过独立检验"
        },
        {
          "key": "c",
          "text": "题目太简单，没有参考价值"
        },
        {
          "key": "d",
          "text": "应该立刻开始学下一章"
        }
      ],
      "answer": 1,
      "explanation": "有例题参照时的正确，可能来自步骤模仿而非概念理解。合上例题独立完成变式题，才能检验理解是否成立。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-009",
      "dimension": "check",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "读完一段难懂的材料后，较有效的理解检查是：",
      "options": [
        {
          "key": "a",
          "text": "把材料再读一遍，读慢一点"
        },
        {
          "key": "b",
          "text": "合上材料，尝试复述它的要点与各部分之间的逻辑关系"
        },
        {
          "key": "c",
          "text": "把生词全部查出来"
        },
        {
          "key": "d",
          "text": "等老师上课讲解"
        }
      ],
      "answer": 1,
      "explanation": "复述要求大脑重新组织信息，能直接暴露哪部分逻辑没接上。重读带来的流畅感容易造成「已经懂了」的错觉。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-010",
      "dimension": "reflect",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "考试错题最有价值的用法是：",
      "options": [
        {
          "key": "a",
          "text": "把正确答案抄一遍"
        },
        {
          "key": "b",
          "text": "分析错因类型（概念不清 / 审题失误 / 计算错误 / 时间不足），并针对错因补练"
        },
        {
          "key": "c",
          "text": "把错题拍照发到社交平台"
        },
        {
          "key": "d",
          "text": "只看分数，不看错题"
        }
      ],
      "answer": 1,
      "explanation": "不同错因对应完全不同的改进动作：概念问题要回课本，审题问题要改读题习惯，计算问题要练规范步骤。不分类的「刷错题」效率最低。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-011",
      "dimension": "reflect",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "同一类错误在几次考试中反复出现。这最说明应该做的是：",
      "options": [
        {
          "key": "a",
          "text": "多刷更多同类题，量变引起质变"
        },
        {
          "key": "b",
          "text": "回到对应的概念重新学习——根源多半是概念缺口而非练习量"
        },
        {
          "key": "c",
          "text": "接受自己不擅长这类题"
        },
        {
          "key": "d",
          "text": "考试时跳过这类题"
        }
      ],
      "answer": 1,
      "explanation": "同类错误反复出现，通常意味着底层概念没有真正建立，刷题只是在重复调用错误或缺失的理解。先补概念，再练题。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-012",
      "dimension": "reflect",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "复盘一次没有执行好的学习计划时，最应避免的归因方式是：",
      "options": [
        {
          "key": "a",
          "text": "「那两天任务量定得过高」"
        },
        {
          "key": "b",
          "text": "「开始时间总是被手机推迟」"
        },
        {
          "key": "c",
          "text": "「我就是太懒了，没救」"
        },
        {
          "key": "d",
          "text": "「中间插入的临时事务没有预留时间」"
        }
      ],
      "answer": 2,
      "explanation": "「我太懒」这类归因指向不可改变的个人特质，给不出任何可执行的改进动作。好的复盘应落在任务量、环境、启动方式等可调整因素上。",
      "source": "本站自编 · 学习策略情境任务",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-013",
      "dimension": "recall",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "学完新内容后，我会合上书，尝试回忆并说出要点。",
      "likertText": "学完新内容后，我会合上书，尝试回忆并说出要点。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-014",
      "dimension": "recall",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "复习时，我更多使用做题和自测，而不是反复看书。",
      "likertText": "复习时，我更多使用做题和自测，而不是反复看书。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-015",
      "dimension": "recall",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我会隔几天再回头检验自己还记得多少。",
      "likertText": "我会隔几天再回头检验自己还记得多少。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-016",
      "dimension": "selfreg",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "状态不好时，我能调整任务的难度或顺序，让自己继续推进。",
      "likertText": "状态不好时，我能调整任务的难度或顺序，让自己继续推进。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-017",
      "dimension": "selfreg",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我能意识到自己在拖延，并采取具体动作打断它（如先做五分钟）。",
      "likertText": "我能意识到自己在拖延，并采取具体动作打断它（如先做五分钟）。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-018",
      "dimension": "selfreg",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我会为学习安排相对固定的时间和地点，减少每天的临时决定。",
      "likertText": "我会为学习安排相对固定的时间和地点，减少每天的临时决定。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-019",
      "dimension": "goal",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我会把学期目标拆成每周可以检查的小目标。",
      "likertText": "我会把学期目标拆成每周可以检查的小目标。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-020",
      "dimension": "goal",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我清楚自己现阶段各门功课的优先顺序。",
      "likertText": "我清楚自己现阶段各门功课的优先顺序。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-021",
      "dimension": "goal",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "计划完不成时，我会调整目标或节奏，而不是自责后放弃。",
      "likertText": "计划完不成时，我会调整目标或节奏，而不是自责后放弃。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-022",
      "dimension": "integrate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "学新知识时，我会有意识地把它和已经学过的内容联系起来。",
      "likertText": "学新知识时，我会有意识地把它和已经学过的内容联系起来。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-023",
      "dimension": "integrate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我会用自己的话整理笔记，而不是照抄原文。",
      "likertText": "我会用自己的话整理笔记，而不是照抄原文。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "LEARN-024",
      "dimension": "integrate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "遇到不同来源说法不一致时，我会去查证哪一种更可靠。",
      "likertText": "遇到不同来源说法不一致时，我会去查证哪一种更可靠。",
      "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 元认知自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    }
  ],
  "scoringConfig": {
    "noComposite": true,
    "note": "情境任务与自我报告严格分图呈现，不合总分；自我评价不直接视为实际学习能力。"
  }
};
