// MindScope V2.0 — migrated from V1.2 (see tools/migrate-v12.py).
// Generated file: do not hand-edit; re-run the migration script.
import type { BankTest } from "../psychometrics/types";

export const MBTI_BANK: BankTest = {
  "slug": "mbti",
  "category": "人格与兴趣",
  "v12Category": "人格探索",
  "name": "MBTI 16 型偏好探索",
  "enName": "MBTI 16-Type Preference Exploration · 非官方探索",
  "typeLabel": "偏好探索（情境二选一 + 情境依赖选项）",
  "evidenceTier": "非官方自编 · 与 MBTI® 官方量表无关",
  "ageMin": 14,
  "minutes": 8,
  "level": "basic",
  "version": "v2.0.1",
  "purpose": "以情境选择的方式探索自己在信息获取、决策与生活安排上的偏好倾向，作为自我观察的起点，而不是给自己贴上固定类型标签。",
  "theory": "四组维度划分源自 Myers-Briggs 偏好传统。需要说明的是：将连续偏好二分为「类型」的做法在心理学界存在争议，同一个人间隔数周重测时类型改变并不罕见。因此本站报告连续倾向分数，对接近中间的维度明确标注「无明显偏好」。",
  "limits": "本站题目为独立编写，未使用 MBTI® 官方量表、题目或报告（MBTI® 为 The Myers-Briggs Company 注册商标）。题量增加不等于心理测量学效度提高，本模块未做任何信效度验证。结果仅供人格探索，不得用于诊断、招聘或分流。",
  "privacy": "匿名作答。答案只用于当场计分并生成报告，保存在当前页面会话内，不上传、不用于任何其他用途。",
  "scoring": "逐维度统计两种偏好的加权选择比例（「看情况」选项计为两端各 0.5）；45%–55% 区间判定为「无明显偏好」。",
  "dimensions": [
    {
      "key": "EI",
      "name": "精力方向",
      "group": null,
      "subConstructs": [],
      "description": "外向（E）— 内向（I）：精力更多来自外部互动还是内部世界",
      "displayOrder": 0
    },
    {
      "key": "SN",
      "name": "信息获取",
      "group": null,
      "subConstructs": [],
      "description": "实感（S）— 直觉（N）：更信任具体事实还是整体模式与可能",
      "displayOrder": 1
    },
    {
      "key": "TF",
      "name": "决策方式",
      "group": null,
      "subConstructs": [],
      "description": "思考（T）— 情感（F）：决策时更优先逻辑后果还是人情价值",
      "displayOrder": 2
    },
    {
      "key": "JP",
      "name": "生活态度",
      "group": null,
      "subConstructs": [],
      "description": "判断（J）— 知觉（P）：更喜欢计划确定还是保持开放灵活",
      "displayOrder": 3
    }
  ],
  "questions": [
    {
      "code": "MBTI-001",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "课间只有十分钟，你通常会：",
      "options": [
        {
          "key": "a",
          "text": "凑到同学堆里聊上几句",
          "pole": "E"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "趴在桌上歇一会儿，或自己看会儿书",
          "pole": "I"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-002",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "社团招新现场有一屋子陌生人，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "先默默逛一圈，心里有数了再开口",
          "pole": "I"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "直接找感兴趣的摊位搭话了解",
          "pole": "E"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-003",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "小组需要选一个人上台汇报，你的第一反应是：",
      "options": [
        {
          "key": "a",
          "text": "如果没人去，我可以先顶上",
          "pole": "E"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "除非被点名，我一般不主动揽这个",
          "pole": "I"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-004",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "有件事要和同学商量，你更习惯：",
      "options": [
        {
          "key": "a",
          "text": "能发文字就发文字，想好了再发",
          "pole": "I"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "直接打个电话或语音，几句话说清",
          "pole": "E"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-005",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "你结识新朋友的方式，更多是：",
      "options": [
        {
          "key": "a",
          "text": "在活动中自然就聊上了",
          "pole": "E"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "经共同朋友介绍，慢慢熟悉起来",
          "pole": "I"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-006",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "一整天高强度的集体活动结束后，你通常：",
      "options": [
        {
          "key": "a",
          "text": "只想回家安静待着，谁也别找我",
          "pole": "I"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "还挺兴奋，能再约一场",
          "pole": "E"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-007",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "思考一道难题时，你更常：",
      "options": [
        {
          "key": "a",
          "text": "说出声来或找人讨论，思路会更清楚",
          "pole": "E"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "安静地自己想，想通了再说",
          "pole": "I"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-008",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "你的聊天消息回复风格更接近：",
      "options": [
        {
          "key": "a",
          "text": "攒一会儿，集中时间再回复",
          "pole": "I"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "看到就回，聊天节奏比较快",
          "pole": "E"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-009",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "在班级里，你的存在感通常是：",
      "options": [
        {
          "key": "a",
          "text": "比较显眼，大家容易注意到我",
          "pole": "E"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "比较低调，不太引人注意",
          "pole": "I"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-010",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "看一份新的规则说明时，你更希望：",
      "options": [
        {
          "key": "a",
          "text": "步骤写得越具体越好，照着做就行",
          "pole": "S"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "讲清大概原则即可，细节边做边摸索",
          "pole": "N"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-011",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "老师讲新课时，哪种讲法让你学得更好？",
      "options": [
        {
          "key": "a",
          "text": "先讲整体框架和背后的原理",
          "pole": "N"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "例子多、讲得细，一步步来",
          "pole": "S"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-012",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "你更容易被哪类内容吸引？",
      "options": [
        {
          "key": "a",
          "text": "记录真实事件、细节丰富的报道",
          "pole": "S"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "探讨趋势、设想未来的分析",
          "pole": "N"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-013",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "做手工或实验时，你更倾向于：",
      "options": [
        {
          "key": "a",
          "text": "严格按步骤来，心里踏实",
          "pole": "S"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "试试改个做法，看看会怎样",
          "pole": "N"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-014",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "回忆昨天发生的事，你更容易想起：",
      "options": [
        {
          "key": "a",
          "text": "整体的感受和大致印象",
          "pole": "N"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "不少具体的细节，如谁说了什么",
          "pole": "S"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-015",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "别人向你介绍一个没去过的地方，你更想先知道：",
      "options": [
        {
          "key": "a",
          "text": "具体在哪、怎么去、有什么可看的",
          "pole": "S"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "它大概是什么风格、给人什么感觉",
          "pole": "N"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-016",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "考试复习时，你的习惯更接近：",
      "options": [
        {
          "key": "a",
          "text": "先把整门课的逻辑框架理顺",
          "pole": "N"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "把知识点逐条落实、把题型做熟",
          "pole": "S"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-017",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "做判断时，你更信任：",
      "options": [
        {
          "key": "a",
          "text": "亲眼见过、亲自验证过的",
          "pole": "S"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "感觉上对路、符合整体判断的",
          "pole": "N"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-018",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "向别人讲述一件事时，你倾向于：",
      "options": [
        {
          "key": "a",
          "text": "按时间顺序，把细节交代清楚",
          "pole": "S"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先说重点和结论，细节对方问了再补",
          "pole": "N"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-019",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "朋友比赛输了很沮丧，来找你，你更可能先：",
      "options": [
        {
          "key": "a",
          "text": "陪他待一会儿，等他情绪平复些",
          "pole": "F"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "帮他复盘问题出在哪里，下次怎么改",
          "pole": "T"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-020",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "班级要定一条新班规，你首先想到的是：",
      "options": [
        {
          "key": "a",
          "text": "它是否对所有人都一视同仁",
          "pole": "T"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "遇到特殊情况时能不能通融",
          "pole": "F"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-021",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "和同学对一件事看法不同时，你更在意：",
      "options": [
        {
          "key": "a",
          "text": "别让这次争论伤了彼此的关系",
          "pole": "F"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先把事实和道理核对清楚",
          "pole": "T"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-022",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "评价一次班级活动办得好不好，你更看重：",
      "options": [
        {
          "key": "a",
          "text": "目标有没有达成、流程有没有问题",
          "pole": "T"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "大家参与得开不开心",
          "pole": "F"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-023",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "有人当众指出了你的错误，你更真实的感受是：",
      "options": [
        {
          "key": "a",
          "text": "如果他说得对，我接受，尽管有点难堪",
          "pole": "T"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "我更在意他说话的方式有没有顾及我的感受",
          "pole": "F"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-024",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "分组时有一位同学没人愿意带，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "按规则和效率分配，轮到谁就谁",
          "pole": "T"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "主动提出把他带进我们组",
          "pole": "F"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-025",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "做选择时，让你更纠结的通常是：",
      "options": [
        {
          "key": "a",
          "text": "怎么选都可能有人不满意",
          "pole": "F"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "几个方案各有利弊，算不清哪个最划算",
          "pole": "T"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-026",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "你更欣赏哪一类老师？",
      "options": [
        {
          "key": "a",
          "text": "讲课条理清楚、要求明确严格的",
          "pole": "T"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "亲切耐心、愿意照顾学生状态的",
          "pole": "F"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-027",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "朋友请你为他和别人的争执评理，你会先：",
      "options": [
        {
          "key": "a",
          "text": "分清谁的说法更站得住脚",
          "pole": "T"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "让两边先消消气，再慢慢说",
          "pole": "F"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-028",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "假期作业，你的典型节奏是：",
      "options": [
        {
          "key": "a",
          "text": "早早写完，后面玩得安心",
          "pole": "J"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先玩，临近开学再集中写",
          "pole": "P"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-029",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "你的书包和手机桌面通常是：",
      "options": [
        {
          "key": "a",
          "text": "有点乱，但找东西基本有数",
          "pole": "P"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "东西各有固定位置，比较整齐",
          "pole": "J"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-030",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "出门旅行或参加活动前，你通常会：",
      "options": [
        {
          "key": "a",
          "text": "提前想好要带什么，甚至列个单子",
          "pole": "J"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "出门时顺手抓齐就行",
          "pole": "P"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-031",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "老师临时调课，打乱了你原来的安排，你通常：",
      "options": [
        {
          "key": "a",
          "text": "心里有点别扭，得重新捋一遍",
          "pole": "J"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "无所谓，跟着走就行",
          "pole": "P"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-032",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "攒钱买一样想要的东西时，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "有余钱就存，没有就算了",
          "pole": "P"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "定好计划，每月存固定的数",
          "pole": "J"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-033",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "写作文或报告时，你的习惯是：",
      "options": [
        {
          "key": "a",
          "text": "先列提纲，再动笔",
          "pole": "J"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "边写边想，写着写着就成型了",
          "pole": "P"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-034",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "截止日期前一晚还没做完任务——这种情况对你来说：",
      "options": [
        {
          "key": "a",
          "text": "很少发生，我一般提前完成",
          "pole": "J"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "相当常见，最后冲刺效率最高",
          "pole": "P"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-035",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "朋友约你周末出去玩，但没定具体计划，你更希望：",
      "options": [
        {
          "key": "a",
          "text": "到了那天再看心情决定",
          "pole": "P"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先定好去哪、几点集合",
          "pole": "J"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-036",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "做完一件事后，你通常会：",
      "options": [
        {
          "key": "a",
          "text": "把东西收拾归位，给这件事画上句号",
          "pole": "J"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先放着，开始下一件更要紧的事",
          "pole": "P"
        }
      ],
      "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
      "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "MBTI-037",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "周末有一天空闲，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "约上几个同学一起出去玩",
          "pole": "E"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "自己安排点喜欢的事做",
          "pole": "I"
        }
      ],
      "explanation": "本题探索空闲时间更倾向与人相处还是独自安排；无标准答案。",
      "source": "本站自编 · 偏好探索（精力方向）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-038",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "班里组织了一个新兴趣小组，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "先加进去看看，和大家一起玩",
          "pole": "E"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先观望一阵，熟悉了再决定",
          "pole": "I"
        }
      ],
      "explanation": "本题探索面对新群体时更倾向直接参与还是先观察；无标准答案。",
      "source": "本站自编 · 偏好探索（精力方向）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-039",
      "dimension": "EI",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "自习课上遇到不会的题，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "马上问问周围的同学",
          "pole": "E"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先自己琢磨，实在想不出再问",
          "pole": "I"
        }
      ],
      "explanation": "本题探索遇到难题时更倾向向外求助还是先独立思考；无标准答案。",
      "source": "本站自编 · 偏好探索（精力方向）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-040",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "拿到一本新教材，你更可能先：",
      "options": [
        {
          "key": "a",
          "text": "翻目录和章节标题，看看整体讲什么",
          "pole": "N"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "从第一页开始，按顺序往下看",
          "pole": "S"
        }
      ],
      "explanation": "本题探索接触新材料时更倾向先把握整体还是按顺序阅读；无标准答案。",
      "source": "本站自编 · 偏好探索（信息获取）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-041",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "听同学讲一个新点子时，你更关注：",
      "options": [
        {
          "key": "a",
          "text": "它有没有具体的例子和数据支撑",
          "pole": "S"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "它背后可能带来什么新变化",
          "pole": "N"
        }
      ],
      "explanation": "本题探索听取新想法时更关注具体依据还是可能的变化；无标准答案。",
      "source": "本站自编 · 偏好探索（信息获取）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-042",
      "dimension": "SN",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "做一道开放性的探究题时，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "先想想有哪些不同的思路可以试",
          "pole": "N"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先找找有没有现成的步骤可以套用",
          "pole": "S"
        }
      ],
      "explanation": "本题探索面对开放性问题时更倾向发散思路还是寻找现成方法；无标准答案。",
      "source": "本站自编 · 偏好探索（信息获取）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-043",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "好朋友向你借笔记，但你自己也还没复习完，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "先把笔记借给他，复习的事再想办法",
          "pole": "F"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先说明自己的情况，约好轮流使用",
          "pole": "T"
        }
      ],
      "explanation": "本题探索在人情与实际安排冲突时更倾向先照顾对方还是先协商办法；无标准答案。",
      "source": "本站自编 · 偏好探索（决策方式）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-044",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "小组作业里有人一直拖进度，你更可能先：",
      "options": [
        {
          "key": "a",
          "text": "直接指出进度问题，让大家按分工推进",
          "pole": "T"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先问问他是不是遇到了什么困难",
          "pole": "F"
        }
      ],
      "explanation": "本题探索面对拖延时更倾向先指出问题还是先了解原因；无标准答案。",
      "source": "本站自编 · 偏好探索（决策方式）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-045",
      "dimension": "TF",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "看到同学因为分数低而哭，你的第一反应更接近：",
      "options": [
        {
          "key": "a",
          "text": "先安慰他，等他平静了再说",
          "pole": "F"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先帮他看看错在哪里",
          "pole": "T"
        }
      ],
      "explanation": "本题探索面对他人难过时更倾向先安抚情绪还是先分析问题；无标准答案。",
      "source": "本站自编 · 偏好探索（决策方式）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-046",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "新学期开始，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "先把这学期的目标和计划列出来",
          "pole": "J"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先过几天，摸清节奏再说",
          "pole": "P"
        }
      ],
      "explanation": "本题探索新阶段开始时更倾向先制定计划还是先适应节奏；无标准答案。",
      "source": "本站自编 · 偏好探索（生活态度）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-047",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "课表临时换了自习内容，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "按新安排来，随机应变就行",
          "pole": "P"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "先把自己的计划重新排一下",
          "pole": "J"
        }
      ],
      "explanation": "本题探索计划被打乱时更倾向随遇而安还是重新安排；无标准答案。",
      "source": "本站自编 · 偏好探索（生活态度）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "MBTI-048",
      "dimension": "JP",
      "subDimension": null,
      "difficulty": null,
      "responseType": "forced_3",
      "stem": "准备一场班级展示，你更可能：",
      "options": [
        {
          "key": "a",
          "text": "提前几天排练好，到时按部就班",
          "pole": "J"
        },
        {
          "key": "m",
          "text": "看情况",
          "pole": "middle"
        },
        {
          "key": "b",
          "text": "准备个大概，现场发挥也不错",
          "pole": "P"
        }
      ],
      "explanation": "本题探索准备展示时更倾向提前排练到位还是留出临场发挥空间；无标准答案。",
      "source": "本站自编 · 偏好探索（生活态度）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    }
  ],
  "scoringConfig": {
    "middlePoints": 0.5,
    "noPreferenceBand": [
      0.45,
      0.55
    ],
    "note": "45%–55% 强制锁定为「无明显偏好（×）」，图表、字母卡、综述与分析四处一致。"
  }
};
