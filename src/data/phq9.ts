// MindScope V2.0 — PHQ-9 抑郁情绪筛查（公开量表中文转写）。
// 筛查不是诊断；分数仅用于提示是否值得进一步关注。
import type { BankTest } from "../psychometrics/types";

export const PHQ9_BANK: BankTest = {
  "slug": "phq9",
  "category": "情绪与状态",
  "name": "抑郁情绪筛查（PHQ-9）",
  "enName": "Depression Screening · PHQ-9",
  "typeLabel": "筛查自评（过去两周）",
  "evidenceTier": "PHQ-9 公开量表 · 筛查不是诊断",
  "ageMin": 14,
  "minutes": 3,
  "level": "basic",
  "version": "v2.0.0",
  "purpose": "了解过去两周内抑郁相关体验出现的频率，作为自我觉察的起点；分数达到提示范围时建议与信任的人聊聊，必要时寻求专业评估。",
  "theory": "PHQ-9 是 Kroenke 等人 2001 年发表的 9 条目抑郁严重程度筛查量表，对应抑郁的 9 组核心表现；常用分界为 5 / 10 / 15 / 20。",
  "limits": "筛查工具，不是诊断工具。分数不能确诊抑郁症，也不能排除抑郁症；是否需要进一步评估应由专业人员判断。本站使用的是量表原题的中文转写，未做本地化信效度验证。",
  "privacy": "匿名作答。答案只用于当场计分并生成报告，不上传、不用于任何其他用途。",
  "scoring": "每题按频率计 0–3 分，总分 0–27 分；5 / 10 / 15 / 20 为文献常用提示分界，仅用于提示是否值得进一步关注，不作诊断分级。",
  "dimensions": [
    {
      "key": "depression",
      "name": "抑郁情绪",
      "group": null,
      "subConstructs": [],
      "description": "过去两周内抑郁相关体验出现的频率",
      "displayOrder": 0
    }
  ],
  "questions": [
    {
      "code": "PHQ9-001",
      "dimension": "depression",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "做事时提不起劲或没有兴趣",
      "options": [
        {
          "key": "a",
          "text": "完全不会",
          "pts": 0
        },
        {
          "key": "b",
          "text": "好几天",
          "pts": 1
        },
        {
          "key": "c",
          "text": "一半以上的天数",
          "pts": 2
        },
        {
          "key": "d",
          "text": "几乎每天",
          "pts": 3
        }
      ],
      "explanation": "本题询问过去两周内该体验出现的频率；筛查分数只反映这段时间的自我报告情况，不是诊断。",
      "source": "PHQ-9 公开量表（Kroenke 等，2001）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PHQ9-002",
      "dimension": "depression",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "感到心情低落、沮丧或绝望",
      "options": [
        {
          "key": "a",
          "text": "完全不会",
          "pts": 0
        },
        {
          "key": "b",
          "text": "好几天",
          "pts": 1
        },
        {
          "key": "c",
          "text": "一半以上的天数",
          "pts": 2
        },
        {
          "key": "d",
          "text": "几乎每天",
          "pts": 3
        }
      ],
      "explanation": "本题询问过去两周内该体验出现的频率；筛查分数只反映这段时间的自我报告情况，不是诊断。",
      "source": "PHQ-9 公开量表（Kroenke 等，2001）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PHQ9-003",
      "dimension": "depression",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "入睡困难、睡不安稳或睡眠过多",
      "options": [
        {
          "key": "a",
          "text": "完全不会",
          "pts": 0
        },
        {
          "key": "b",
          "text": "好几天",
          "pts": 1
        },
        {
          "key": "c",
          "text": "一半以上的天数",
          "pts": 2
        },
        {
          "key": "d",
          "text": "几乎每天",
          "pts": 3
        }
      ],
      "explanation": "本题询问过去两周内该体验出现的频率；筛查分数只反映这段时间的自我报告情况，不是诊断。",
      "source": "PHQ-9 公开量表（Kroenke 等，2001）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PHQ9-004",
      "dimension": "depression",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "感到疲倦或没有活力",
      "options": [
        {
          "key": "a",
          "text": "完全不会",
          "pts": 0
        },
        {
          "key": "b",
          "text": "好几天",
          "pts": 1
        },
        {
          "key": "c",
          "text": "一半以上的天数",
          "pts": 2
        },
        {
          "key": "d",
          "text": "几乎每天",
          "pts": 3
        }
      ],
      "explanation": "本题询问过去两周内该体验出现的频率；筛查分数只反映这段时间的自我报告情况，不是诊断。",
      "source": "PHQ-9 公开量表（Kroenke 等，2001）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PHQ9-005",
      "dimension": "depression",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "食欲不振或吃太多",
      "options": [
        {
          "key": "a",
          "text": "完全不会",
          "pts": 0
        },
        {
          "key": "b",
          "text": "好几天",
          "pts": 1
        },
        {
          "key": "c",
          "text": "一半以上的天数",
          "pts": 2
        },
        {
          "key": "d",
          "text": "几乎每天",
          "pts": 3
        }
      ],
      "explanation": "本题询问过去两周内该体验出现的频率；筛查分数只反映这段时间的自我报告情况，不是诊断。",
      "source": "PHQ-9 公开量表（Kroenke 等，2001）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PHQ9-006",
      "dimension": "depression",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "觉得自己很糟，或觉得自己很失败，或让自己或家人失望",
      "options": [
        {
          "key": "a",
          "text": "完全不会",
          "pts": 0
        },
        {
          "key": "b",
          "text": "好几天",
          "pts": 1
        },
        {
          "key": "c",
          "text": "一半以上的天数",
          "pts": 2
        },
        {
          "key": "d",
          "text": "几乎每天",
          "pts": 3
        }
      ],
      "explanation": "本题询问过去两周内该体验出现的频率；筛查分数只反映这段时间的自我报告情况，不是诊断。",
      "source": "PHQ-9 公开量表（Kroenke 等，2001）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PHQ9-007",
      "dimension": "depression",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "对事物专注有困难，例如阅读报纸或看电视时",
      "options": [
        {
          "key": "a",
          "text": "完全不会",
          "pts": 0
        },
        {
          "key": "b",
          "text": "好几天",
          "pts": 1
        },
        {
          "key": "c",
          "text": "一半以上的天数",
          "pts": 2
        },
        {
          "key": "d",
          "text": "几乎每天",
          "pts": 3
        }
      ],
      "explanation": "本题询问过去两周内该体验出现的频率；筛查分数只反映这段时间的自我报告情况，不是诊断。",
      "source": "PHQ-9 公开量表（Kroenke 等，2001）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PHQ9-008",
      "dimension": "depression",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "动作或说话速度缓慢到别人已经察觉，或正好相反，烦躁或坐立不安、动来动去的情况比平常多",
      "options": [
        {
          "key": "a",
          "text": "完全不会",
          "pts": 0
        },
        {
          "key": "b",
          "text": "好几天",
          "pts": 1
        },
        {
          "key": "c",
          "text": "一半以上的天数",
          "pts": 2
        },
        {
          "key": "d",
          "text": "几乎每天",
          "pts": 3
        }
      ],
      "explanation": "本题询问过去两周内该体验出现的频率；筛查分数只反映这段时间的自我报告情况，不是诊断。",
      "source": "PHQ-9 公开量表（Kroenke 等，2001）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PHQ9-009",
      "dimension": "depression",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "有不如死掉或用某种方式伤害自己的念头",
      "options": [
        {
          "key": "a",
          "text": "完全不会",
          "pts": 0
        },
        {
          "key": "b",
          "text": "好几天",
          "pts": 1
        },
        {
          "key": "c",
          "text": "一半以上的天数",
          "pts": 2
        },
        {
          "key": "d",
          "text": "几乎每天",
          "pts": 3
        }
      ],
      "explanation": "本题询问过去两周内该体验出现的频率；筛查分数只反映这段时间的自我报告情况，不是诊断。",
      "source": "PHQ-9 公开量表（Kroenke 等，2001）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    }
  ],
  "scoringConfig": {
    "maxTotal": 27,
    "screening": true,
    "cutoffs": "5 / 10 / 15 / 20（Kroenke 等，2001）"
  }
};
