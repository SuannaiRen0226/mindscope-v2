// MindScope V2.0 — PSS-10 压力感受自评（公开量表中文转写）。
// 仅报告总分，无公认分界；自评不是诊断。
import type { BankTest } from "../psychometrics/types";

export const PSS_BANK: BankTest = {
  "slug": "pss",
  "category": "情绪与状态",
  "name": "压力感受自评（PSS-10）",
  "enName": "Perceived Stress · PSS-10",
  "typeLabel": "自评（过去一个月）",
  "evidenceTier": "PSS-10 公开量表 · 仅报告总分，无公认分界",
  "ageMin": 14,
  "minutes": 3,
  "level": "basic",
  "version": "v2.0.0",
  "purpose": "了解过去一个月内自我感受到的压力程度，作为自我觉察的参考。",
  "theory": "PSS-10 是 Cohen 等人 1983 年发表的压力感受量表，测量个体对生活中不可预测、不可控与超负荷事件的主观感受；该量表没有公认的临床分界，只报告总分。",
  "limits": "自评工具，不是诊断工具。总分没有公认的分界值，不划分轻重等级；分数高只说明这段时间自我感受到的压力较大，不代表患病。本站使用的是量表原题的中文转写，未做本地化信效度验证。",
  "privacy": "匿名作答。答案只用于当场计分并生成报告，不上传、不用于任何其他用途。",
  "scoring": "每题计 0–4 分（反向题已反向处理），总分 0–40 分；无公认分界，只报告总分与逐题作答。",
  "dimensions": [
    {
      "key": "stress",
      "name": "压力感受",
      "group": null,
      "subConstructs": [],
      "description": "过去一个月内感受到的压力程度",
      "displayOrder": 0
    }
  ],
  "questions": [
    {
      "code": "PSS-001",
      "dimension": "stress",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "因为发生了意料之外的事情而感到心烦意乱",
      "options": [
        {
          "key": "a",
          "text": "从不",
          "pts": 0
        },
        {
          "key": "b",
          "text": "偶尔",
          "pts": 1
        },
        {
          "key": "c",
          "text": "有时",
          "pts": 2
        },
        {
          "key": "d",
          "text": "常常",
          "pts": 3
        },
        {
          "key": "e",
          "text": "总是",
          "pts": 4
        }
      ],
      "explanation": "本题询问过去一个月内该感受出现的频率；总分只反映这段时间自我感受到的压力程度，不作诊断或分级。",
      "source": "PSS-10 公开量表（Cohen 等，1983）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PSS-002",
      "dimension": "stress",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "感到无法控制生活中的重要事情",
      "options": [
        {
          "key": "a",
          "text": "从不",
          "pts": 0
        },
        {
          "key": "b",
          "text": "偶尔",
          "pts": 1
        },
        {
          "key": "c",
          "text": "有时",
          "pts": 2
        },
        {
          "key": "d",
          "text": "常常",
          "pts": 3
        },
        {
          "key": "e",
          "text": "总是",
          "pts": 4
        }
      ],
      "explanation": "本题询问过去一个月内该感受出现的频率；总分只反映这段时间自我感受到的压力程度，不作诊断或分级。",
      "source": "PSS-10 公开量表（Cohen 等，1983）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PSS-003",
      "dimension": "stress",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "感到紧张和压力很大",
      "options": [
        {
          "key": "a",
          "text": "从不",
          "pts": 0
        },
        {
          "key": "b",
          "text": "偶尔",
          "pts": 1
        },
        {
          "key": "c",
          "text": "有时",
          "pts": 2
        },
        {
          "key": "d",
          "text": "常常",
          "pts": 3
        },
        {
          "key": "e",
          "text": "总是",
          "pts": 4
        }
      ],
      "explanation": "本题询问过去一个月内该感受出现的频率；总分只反映这段时间自我感受到的压力程度，不作诊断或分级。",
      "source": "PSS-10 公开量表（Cohen 等，1983）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PSS-004",
      "dimension": "stress",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "对处理个人问题有信心（反向题）",
      "options": [
        {
          "key": "a",
          "text": "从不",
          "pts": 4
        },
        {
          "key": "b",
          "text": "偶尔",
          "pts": 3
        },
        {
          "key": "c",
          "text": "有时",
          "pts": 2
        },
        {
          "key": "d",
          "text": "常常",
          "pts": 1
        },
        {
          "key": "e",
          "text": "总是",
          "pts": 0
        }
      ],
      "explanation": "本题询问过去一个月内该感受出现的频率；总分只反映这段时间自我感受到的压力程度，不作诊断或分级。本题为反向题，计分时已按反向处理。",
      "source": "PSS-10 公开量表（Cohen 等，1983）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PSS-005",
      "dimension": "stress",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "感到事情进展顺利（反向题）",
      "options": [
        {
          "key": "a",
          "text": "从不",
          "pts": 4
        },
        {
          "key": "b",
          "text": "偶尔",
          "pts": 3
        },
        {
          "key": "c",
          "text": "有时",
          "pts": 2
        },
        {
          "key": "d",
          "text": "常常",
          "pts": 1
        },
        {
          "key": "e",
          "text": "总是",
          "pts": 0
        }
      ],
      "explanation": "本题询问过去一个月内该感受出现的频率；总分只反映这段时间自我感受到的压力程度，不作诊断或分级。本题为反向题，计分时已按反向处理。",
      "source": "PSS-10 公开量表（Cohen 等，1983）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PSS-006",
      "dimension": "stress",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "感到无法应付所有要做的事情",
      "options": [
        {
          "key": "a",
          "text": "从不",
          "pts": 0
        },
        {
          "key": "b",
          "text": "偶尔",
          "pts": 1
        },
        {
          "key": "c",
          "text": "有时",
          "pts": 2
        },
        {
          "key": "d",
          "text": "常常",
          "pts": 3
        },
        {
          "key": "e",
          "text": "总是",
          "pts": 4
        }
      ],
      "explanation": "本题询问过去一个月内该感受出现的频率；总分只反映这段时间自我感受到的压力程度，不作诊断或分级。",
      "source": "PSS-10 公开量表（Cohen 等，1983）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PSS-007",
      "dimension": "stress",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "能够控制生活中的烦恼（反向题）",
      "options": [
        {
          "key": "a",
          "text": "从不",
          "pts": 4
        },
        {
          "key": "b",
          "text": "偶尔",
          "pts": 3
        },
        {
          "key": "c",
          "text": "有时",
          "pts": 2
        },
        {
          "key": "d",
          "text": "常常",
          "pts": 1
        },
        {
          "key": "e",
          "text": "总是",
          "pts": 0
        }
      ],
      "explanation": "本题询问过去一个月内该感受出现的频率；总分只反映这段时间自我感受到的压力程度，不作诊断或分级。本题为反向题，计分时已按反向处理。",
      "source": "PSS-10 公开量表（Cohen 等，1983）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PSS-008",
      "dimension": "stress",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "感到自己能够驾驭一切（反向题）",
      "options": [
        {
          "key": "a",
          "text": "从不",
          "pts": 4
        },
        {
          "key": "b",
          "text": "偶尔",
          "pts": 3
        },
        {
          "key": "c",
          "text": "有时",
          "pts": 2
        },
        {
          "key": "d",
          "text": "常常",
          "pts": 1
        },
        {
          "key": "e",
          "text": "总是",
          "pts": 0
        }
      ],
      "explanation": "本题询问过去一个月内该感受出现的频率；总分只反映这段时间自我感受到的压力程度，不作诊断或分级。本题为反向题，计分时已按反向处理。",
      "source": "PSS-10 公开量表（Cohen 等，1983）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PSS-009",
      "dimension": "stress",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "因为自己无法控制的事情而生气",
      "options": [
        {
          "key": "a",
          "text": "从不",
          "pts": 0
        },
        {
          "key": "b",
          "text": "偶尔",
          "pts": 1
        },
        {
          "key": "c",
          "text": "有时",
          "pts": 2
        },
        {
          "key": "d",
          "text": "常常",
          "pts": 3
        },
        {
          "key": "e",
          "text": "总是",
          "pts": 4
        }
      ],
      "explanation": "本题询问过去一个月内该感受出现的频率；总分只反映这段时间自我感受到的压力程度，不作诊断或分级。",
      "source": "PSS-10 公开量表（Cohen 等，1983）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "PSS-010",
      "dimension": "stress",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "感到困难越积越多，难以克服",
      "options": [
        {
          "key": "a",
          "text": "从不",
          "pts": 0
        },
        {
          "key": "b",
          "text": "偶尔",
          "pts": 1
        },
        {
          "key": "c",
          "text": "有时",
          "pts": 2
        },
        {
          "key": "d",
          "text": "常常",
          "pts": 3
        },
        {
          "key": "e",
          "text": "总是",
          "pts": 4
        }
      ],
      "explanation": "本题询问过去一个月内该感受出现的频率；总分只反映这段时间自我感受到的压力程度，不作诊断或分级。",
      "source": "PSS-10 公开量表（Cohen 等，1983）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    }
  ],
  "scoringConfig": {
    "maxTotal": 40,
    "screening": true,
    "cutoffs": "无公认分界，仅报告总分"
  }
};
