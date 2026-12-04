// MindScope V2.0 — GAD-7 焦虑情绪筛查（公开量表中文转写）。
// 筛查不是诊断；分数仅用于提示是否值得进一步关注。
import type { BankTest } from "../psychometrics/types";

export const GAD7_BANK: BankTest = {
  "slug": "gad7",
  "category": "情绪与状态",
  "name": "焦虑情绪筛查（GAD-7）",
  "enName": "Anxiety Screening · GAD-7",
  "typeLabel": "筛查自评（过去两周）",
  "evidenceTier": "GAD-7 公开量表 · 筛查不是诊断",
  "ageMin": 14,
  "minutes": 2,
  "level": "basic",
  "version": "v2.0.0",
  "purpose": "了解过去两周内焦虑相关体验出现的频率，作为自我觉察的起点；分数达到提示范围时建议与信任的人聊聊，必要时寻求专业评估。",
  "theory": "GAD-7 是 Spitzer 等人 2006 年发表的 7 条目广泛性焦虑筛查量表；常用分界为 5 / 10 / 15。",
  "limits": "筛查工具，不是诊断工具。分数不能确诊焦虑障碍，也不能排除焦虑障碍；是否需要进一步评估应由专业人员判断。本站使用的是量表原题的中文转写，未做本地化信效度验证。",
  "privacy": "匿名作答。答案只用于当场计分并生成报告，不上传、不用于任何其他用途。",
  "scoring": "每题按频率计 0–3 分，总分 0–21 分；5 / 10 / 15 为文献常用提示分界，仅用于提示是否值得进一步关注，不作诊断分级。",
  "dimensions": [
    {
      "key": "anxiety",
      "name": "焦虑情绪",
      "group": null,
      "subConstructs": [],
      "description": "过去两周内焦虑相关体验出现的频率",
      "displayOrder": 0
    }
  ],
  "questions": [
    {
      "code": "GAD7-001",
      "dimension": "anxiety",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "感到紧张、焦虑或急切",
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
      "source": "GAD-7 公开量表（Spitzer 等，2006）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "GAD7-002",
      "dimension": "anxiety",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "不能停止或无法控制担忧",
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
      "source": "GAD-7 公开量表（Spitzer 等，2006）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "GAD7-003",
      "dimension": "anxiety",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "对各种各样的事情担忧过多",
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
      "source": "GAD-7 公开量表（Spitzer 等，2006）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "GAD7-004",
      "dimension": "anxiety",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "很难放松下来",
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
      "source": "GAD-7 公开量表（Spitzer 等，2006）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "GAD7-005",
      "dimension": "anxiety",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "由于不安而无法静坐",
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
      "source": "GAD-7 公开量表（Spitzer 等，2006）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "GAD7-006",
      "dimension": "anxiety",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "变得容易烦恼或急躁",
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
      "source": "GAD-7 公开量表（Spitzer 等，2006）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "GAD7-007",
      "dimension": "anxiety",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "感到害怕，好像有什么可怕的事情会发生",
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
      "source": "GAD-7 公开量表（Spitzer 等，2006）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    }
  ],
  "scoringConfig": {
    "maxTotal": 21,
    "screening": true,
    "cutoffs": "5 / 10 / 15（Spitzer 等，2006）"
  }
};
