// MindScope V2.0 — migrated from V1.2 (see tools/migrate-v12.py).
// Generated file: do not hand-edit; re-run the migration script.
import type { BankTest } from "../psychometrics/types";

export const EQ_BANK: BankTest = {
  "slug": "eq",
  "category": "情绪与状态",
  "v12Category": "情绪能力",
  "name": "情绪能力评估",
  "enName": "Emotional Scenario Assessment · 探索性情绪学习模块",
  "typeLabel": "情境任务 + 自我报告（两类独立呈现）",
  "evidenceTier": "理论框架 + 自编题目 · 探索性模块 · 无标准化 EQ 分数",
  "ageMin": 14,
  "minutes": 10,
  "level": "standard",
  "version": "v2.0.1",
  "purpose": "从情绪识别、促进、理解、管理四个能力分支观察自己在情境任务中的选择倾向，并与自我报告的情绪觉察、调节策略等并列对照——两者是不同类型的证据，分别呈现、互不推断。",
  "theory": "能力部分依据 Mayer & Salovey 的情绪智力四分支能力模型（识别情绪、促进思维、理解情绪、管理情绪）；自我报告部分考察情绪觉察、自我理解、调节策略与恢复倾向；共情部分区分认知共情（观点采择）与情绪共鸣。本站题目均为自编，未使用 MSCEIT 等受版权保护的正式测验材料。由于没有专家共识评分程序，情境任务的赋分只是依据理论一般原则的练习性参考赋分。",
  "limits": "本模块定位为 Emotional Scenario Assessment（情绪情境判断与理解练习），不是标准化情绪智力测验：情境选择不等于实际能力。本模块不输出 EQ 分数。情境题测的是「在描述情境中倾向于选择什么」，不等同于真实行为表现；自我报告反映自我认知，可能偏高或偏低。两类分数独立呈现，本站不根据两者差距推断你是否高估或低估自己。",
  "privacy": "匿名作答。答案只用于当场计分并生成报告，保存在当前页面会话内，不上传、不用于任何其他用途。",
  "scoring": "情境任务按选项参考赋分（0–3）汇总各分支原始分；自我报告与共情按李克特 5 点计算各维度均分。三部分独立呈现，不合成总分。",
  "dimensions": [
    {
      "key": "perceive",
      "name": "情绪识别",
      "group": "scenario",
      "subConstructs": [],
      "description": "从言语、语气与状态变化中察觉自己与他人的情绪信号",
      "displayOrder": 0
    },
    {
      "key": "facilitate",
      "name": "情绪促进思维",
      "group": "scenario",
      "subConstructs": [],
      "description": "让情绪状态服务于当前任务：知道何种状态适合何种工作，并能调用情绪信息",
      "displayOrder": 1
    },
    {
      "key": "understand",
      "name": "情绪理解",
      "group": "scenario",
      "subConstructs": [],
      "description": "理解情绪的成因、混合状态与随评价改变而变化的规律",
      "displayOrder": 2
    },
    {
      "key": "manage",
      "name": "情绪管理",
      "group": "scenario",
      "subConstructs": [],
      "description": "在压力、冲突与低落情境中选择建设性的应对与恢复方式",
      "displayOrder": 3
    },
    {
      "key": "aware",
      "name": "情绪觉察",
      "group": "self",
      "subConstructs": [],
      "description": "对自己情绪变化与身体信号的察觉程度（自评）",
      "displayOrder": 4
    },
    {
      "key": "sunderstand",
      "name": "情绪理解（自我）",
      "group": "self",
      "subConstructs": [],
      "description": "对自己情绪成因与触发因素的了解程度（自评）",
      "displayOrder": 5
    },
    {
      "key": "sregulate",
      "name": "情绪调节策略",
      "group": "self",
      "subConstructs": [],
      "description": "让自己平静下来、控制回应方式的策略储备（自评）",
      "displayOrder": 6
    },
    {
      "key": "recovery",
      "name": "情绪恢复倾向",
      "group": "self",
      "subConstructs": [],
      "description": "挫折与不愉快之后恢复状态的速度与方法（自评）",
      "displayOrder": 7
    },
    {
      "key": "perspective",
      "name": "观点采择",
      "group": "empathy",
      "subConstructs": [],
      "description": "认知共情：从他人角度理解其想法与立场（自评）",
      "displayOrder": 8
    },
    {
      "key": "resonance",
      "name": "情绪共鸣",
      "group": "empathy",
      "subConstructs": [],
      "description": "情绪共鸣：被他人情绪感染、感同身受的程度（自评）",
      "displayOrder": 9
    }
  ],
  "questions": [
    {
      "code": "EQ-001",
      "dimension": "perceive",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：一位平时很爱说话的同学，今天一整天都很沉默，回答问题也心不在焉。下列判断最合适的是：",
      "options": [
        {
          "key": "a",
          "text": "他今天可能遇到了什么事，值得留意",
          "pts": 3
        },
        {
          "key": "b",
          "text": "他可能只是今天比较累，先观察一下",
          "pts": 1
        },
        {
          "key": "c",
          "text": "他大概是想一个人静静，等他自己说",
          "pts": 1
        },
        {
          "key": "d",
          "text": "他可能对某件事不满意，先别急着下结论",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-002",
      "dimension": "perceive",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：朋友笑着对你说「我没事」，但说话时声音发抖、眼眶发红。更应该相信的是：",
      "options": [
        {
          "key": "a",
          "text": "他言语之外的信号更可信，他并不好受",
          "pts": 3
        },
        {
          "key": "b",
          "text": "他说没事，可能是还不想谈，先等等",
          "pts": 1
        },
        {
          "key": "c",
          "text": "他可能只是累了，情绪不一定很差",
          "pts": 1
        },
        {
          "key": "d",
          "text": "他也许在强撑，先陪着他别追问",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-003",
      "dimension": "perceive",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：月考成绩刚公布，同桌突然把书合上、趴在桌上一动不动。较合理的判断是：",
      "options": [
        {
          "key": "a",
          "text": "他可能正为成绩难受，先别打扰，课后再关心",
          "pts": 3
        },
        {
          "key": "b",
          "text": "他可能只是累了，想趴一会儿恢复",
          "pts": 1
        },
        {
          "key": "c",
          "text": "他可能在想别的事，不一定和成绩有关",
          "pts": 1
        },
        {
          "key": "d",
          "text": "他可能需要独处，等他缓一缓再问",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-004",
      "dimension": "perceive",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：平时回复消息很长的朋友，今天只回了一句「嗯。」。较合适的理解是：",
      "options": [
        {
          "key": "a",
          "text": "他可能不方便或情绪不高，单凭一句不宜下结论",
          "pts": 3
        },
        {
          "key": "b",
          "text": "他可能只是随手回复，没有特别含义",
          "pts": 2
        },
        {
          "key": "c",
          "text": "他可能在忙，回复简短不代表态度变了",
          "pts": 1
        },
        {
          "key": "d",
          "text": "他可能心情一般，先观察后续再判断",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-005",
      "dimension": "facilitate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：你需要完成一份要求细致、不能出错的核对表格。下列哪种状态更适合这项任务？",
      "options": [
        {
          "key": "a",
          "text": "平静、略带谨慎的状态，细节更不容易错",
          "pts": 3
        },
        {
          "key": "b",
          "text": "轻松愉快的状态，速度快但容易漏细节",
          "pts": 1
        },
        {
          "key": "c",
          "text": "略带紧张的状态，警觉但容易分心",
          "pts": 1
        },
        {
          "key": "d",
          "text": "兴奋的状态，干劲足但细节容易被忽略",
          "pts": 0
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-006",
      "dimension": "facilitate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：小组马上要进行一场头脑风暴，需要尽可能多的新点子。哪种状态更有帮助？",
      "options": [
        {
          "key": "a",
          "text": "轻松愉快、略带兴奋，联想更容易打开",
          "pts": 3
        },
        {
          "key": "b",
          "text": "平静专注的状态，点子可能少但更扎实",
          "pts": 1
        },
        {
          "key": "c",
          "text": "略带紧张的状态，思路容易收得太紧",
          "pts": 1
        },
        {
          "key": "d",
          "text": "疲惫的状态，联想和反应都会变慢",
          "pts": 0
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-007",
      "dimension": "facilitate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：你因为担心明天的演讲而睡不着。把这种焦虑「用起来」的做法是：",
      "options": [
        {
          "key": "a",
          "text": "把担心化成行动：过一遍提纲，准备可能的问题",
          "pts": 3
        },
        {
          "key": "b",
          "text": "先写下最担心的两三点，再逐一想对策",
          "pts": 2
        },
        {
          "key": "c",
          "text": "起来活动一会儿，让身体先放松下来",
          "pts": 1
        },
        {
          "key": "d",
          "text": "告诉自己担心很正常，明早再最后过一遍",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-008",
      "dimension": "facilitate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：小组讨论陷入僵局，没人说话。善于利用情绪信息的做法是：",
      "options": [
        {
          "key": "a",
          "text": "点出大家可能有顾虑，提议休息几分钟再继续",
          "pts": 3
        },
        {
          "key": "b",
          "text": "先请一个人说说想法，打破沉默再说",
          "pts": 1
        },
        {
          "key": "c",
          "text": "换一个更小的议题，让讨论重新流动起来",
          "pts": 1
        },
        {
          "key": "d",
          "text": "直接按原计划投票，先定下来再讨论",
          "pts": 0
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-009",
      "dimension": "understand",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：考试前一晚感到焦虑。这种焦虑最可能说明：",
      "options": [
        {
          "key": "a",
          "text": "你在意这次考试，大脑在提醒你做准备",
          "pts": 3
        },
        {
          "key": "b",
          "text": "焦虑很常见，不代表你比别人差",
          "pts": 1
        },
        {
          "key": "c",
          "text": "焦虑可能帮你更认真准备，也可能影响发挥",
          "pts": 1
        },
        {
          "key": "d",
          "text": "焦虑只是信号之一，还要看你睡得好不好",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-010",
      "dimension": "understand",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：一个人刚刚升职，却显得闷闷不乐。较合理的理解是：",
      "options": [
        {
          "key": "a",
          "text": "新职位有压力、关系也在变，情绪可以是混合的",
          "pts": 3
        },
        {
          "key": "b",
          "text": "他可能还没适应新角色，需要一点时间",
          "pts": 1
        },
        {
          "key": "c",
          "text": "他可能在担心自己做不好，压力比较大",
          "pts": 1
        },
        {
          "key": "d",
          "text": "他也许只是今天状态不好，过两天就好",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-011",
      "dimension": "understand",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：小周先是因被误会而愤怒，得知真相后，愤怒很快变成了内疚。这说明：",
      "options": [
        {
          "key": "a",
          "text": "情绪会随着对情境的重新评价而变化",
          "pts": 3
        },
        {
          "key": "b",
          "text": "误会解除后，情绪跟着事实一起变了",
          "pts": 2
        },
        {
          "key": "c",
          "text": "愤怒和内疚可以先后出现，并不矛盾",
          "pts": 1
        },
        {
          "key": "d",
          "text": "他可能在反思自己当时的反应",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-012",
      "dimension": "understand",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：毕业典礼上，很多同学又哭又笑。对此最贴切的描述是：",
      "options": [
        {
          "key": "a",
          "text": "喜悦与不舍同时存在的混合情绪",
          "pts": 3
        },
        {
          "key": "b",
          "text": "既高兴毕业，又舍不得分开，很常见",
          "pts": 1
        },
        {
          "key": "c",
          "text": "情绪本来就可以复杂，不必非此即彼",
          "pts": 1
        },
        {
          "key": "d",
          "text": "有人哭有人笑，各自的感受不一样",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-013",
      "dimension": "manage",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：你认真准备的发言被当众否定，你感到很生气。此刻较合适的做法是：",
      "options": [
        {
          "key": "a",
          "text": "先停顿、放慢呼吸，弄清批评的具体所指再回应",
          "pts": 3
        },
        {
          "key": "b",
          "text": "先离开现场，等冷静下来再回来谈",
          "pts": 2
        },
        {
          "key": "c",
          "text": "记下批评的内容，事后再核对是否属实",
          "pts": 1
        },
        {
          "key": "d",
          "text": "先承认对方的出发点，再说自己的看法",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-014",
      "dimension": "manage",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：连续几天状态低落。下列哪种做法更有助于恢复？",
      "options": [
        {
          "key": "a",
          "text": "保持基本作息、适度活动，找信任的人聊一聊",
          "pts": 3
        },
        {
          "key": "b",
          "text": "先保证睡眠，再慢慢恢复日常节奏",
          "pts": 1
        },
        {
          "key": "c",
          "text": "做一件小事找回一点掌控感，再逐步恢复",
          "pts": 1
        },
        {
          "key": "d",
          "text": "给自己几天时间，不急着立刻好起来",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-015",
      "dimension": "manage",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：好朋友误会了你，还在班级群里说了重话，你很生气。较合适的处理是：",
      "options": [
        {
          "key": "a",
          "text": "先私下找他核对事实，等双方平静些再谈",
          "pts": 3
        },
        {
          "key": "b",
          "text": "先冷静一晚，明天再私下找他谈",
          "pts": 1
        },
        {
          "key": "c",
          "text": "请共同的朋友帮忙传话，缓和一下",
          "pts": 1
        },
        {
          "key": "d",
          "text": "先在群里简单说明，等他回应再说",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-016",
      "dimension": "manage",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：考试失利后一整天情绪低落，晚上还有复习任务。较合适的做法是：",
      "options": [
        {
          "key": "a",
          "text": "允许自己难过一会儿，运动或休息后再复习",
          "pts": 3
        },
        {
          "key": "b",
          "text": "先睡一觉，明早头脑清醒时再复习",
          "pts": 1
        },
        {
          "key": "c",
          "text": "把今晚的任务拆小，先做最简单的部分",
          "pts": 2
        },
        {
          "key": "d",
          "text": "和同学聊聊失利，再一起对答案",
          "pts": 1
        }
      ],
      "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；情境选择不等于实际能力。",
      "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
      "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
      "reviewStatus": "v2_revised"
    },
    {
      "code": "EQ-017",
      "dimension": "aware",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我能很快察觉到自己情绪的变化。",
      "likertText": "我能很快察觉到自己情绪的变化。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-018",
      "dimension": "aware",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我能分辨自己此刻是紧张、烦躁，还是单纯累了。",
      "likertText": "我能分辨自己此刻是紧张、烦躁，还是单纯累了。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-019",
      "dimension": "aware",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "当我身体紧绷、心跳加快时，我能意识到这可能是情绪反应。",
      "likertText": "当我身体紧绷、心跳加快时，我能意识到这可能是情绪反应。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-020",
      "dimension": "sunderstand",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我能说清楚自己某种情绪产生的原因。",
      "likertText": "我能说清楚自己某种情绪产生的原因。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-021",
      "dimension": "sunderstand",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我知道哪些事情最容易影响我的情绪。",
      "likertText": "我知道哪些事情最容易影响我的情绪。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-022",
      "dimension": "sunderstand",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "进入一个新情境之前，我大致能预料自己会有什么感受。",
      "likertText": "进入一个新情境之前，我大致能预料自己会有什么感受。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-023",
      "dimension": "sregulate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "情绪激动时，我有办法让自己慢慢平静下来。",
      "likertText": "情绪激动时，我有办法让自己慢慢平静下来。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-024",
      "dimension": "sregulate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "生气时，我能先停下来，再决定怎么回应。",
      "likertText": "生气时，我能先停下来，再决定怎么回应。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-025",
      "dimension": "sregulate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我会根据场合，调整自己表达情绪的方式。",
      "likertText": "我会根据场合，调整自己表达情绪的方式。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-026",
      "dimension": "recovery",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "遇到挫折之后，我通常能在合理的时间内恢复状态。",
      "likertText": "遇到挫折之后，我通常能在合理的时间内恢复状态。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-027",
      "dimension": "recovery",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "一次不愉快的经历，一般不会影响我一整天。",
      "likertText": "一次不愉快的经历，一般不会影响我一整天。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-028",
      "dimension": "recovery",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "状态不好时，我知道用什么方法能让自己恢复（如运动、休息、倾诉）。",
      "likertText": "状态不好时，我知道用什么方法能让自己恢复（如运动、休息、倾诉）。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-029",
      "dimension": "perspective",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "与人意见不同时，我会先试着从对方的角度想一遍。",
      "likertText": "与人意见不同时，我会先试着从对方的角度想一遍。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-030",
      "dimension": "perspective",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "我能想象处在对方的位置时，会怎么想、怎么做。",
      "likertText": "我能想象处在对方的位置时，会怎么想、怎么做。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-031",
      "dimension": "perspective",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "争论之前，我会先确认自己真的理解了对方的意思。",
      "likertText": "争论之前，我会先确认自己真的理解了对方的意思。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-032",
      "dimension": "resonance",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "看到别人难过，我心里也会跟着不好受。",
      "likertText": "看到别人难过，我心里也会跟着不好受。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-033",
      "dimension": "resonance",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "朋友特别开心时，我很容易被他的情绪感染。",
      "likertText": "朋友特别开心时，我很容易被他的情绪感染。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-034",
      "dimension": "resonance",
      "subDimension": null,
      "difficulty": null,
      "responseType": "likert_5",
      "stem": "他人情绪的变化，常常会影响到我自己的状态。",
      "likertText": "他人情绪的变化，常常会影响到我自己的状态。",
      "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
      "source": "本站自编 · 情绪自我报告",
      "designBasis": "",
      "reviewStatus": "reviewed"
    },
    {
      "code": "EQ-035",
      "dimension": "perceive",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：宿舍里，平时总哼着歌的室友今晚洗漱完一声不吭，爬上床就蒙头睡了。较合适的判断是：",
      "options": [
        {
          "key": "a",
          "text": "他可能今天累了或有心事，先留意一下",
          "pts": 3
        },
        {
          "key": "b",
          "text": "他可能只是想早点睡，别多想",
          "pts": 1
        },
        {
          "key": "c",
          "text": "他大概和谁闹了别扭，等他自己说",
          "pts": 1
        },
        {
          "key": "d",
          "text": "他也许今天心情一般，明天再观察",
          "pts": 1
        }
      ],
      "explanation": "留意状态变化并暂缓下结论，是情绪识别中结合言语外线索做谨慎判断的做法。",
      "source": "本站自编 · 情绪情境（情绪识别）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "EQ-036",
      "dimension": "perceive",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：上课时，老师点名让一位同学回答问题，他站起来后声音很小、一直抠手指。较合适的判断是：",
      "options": [
        {
          "key": "a",
          "text": "他可能只是嗓子不舒服，没什么特别",
          "pts": 1
        },
        {
          "key": "b",
          "text": "他可能有点紧张，不是不想回答",
          "pts": 3
        },
        {
          "key": "c",
          "text": "他大概没听清题目，需要再听一遍",
          "pts": 1
        },
        {
          "key": "d",
          "text": "他也许昨晚没睡好，状态比较差",
          "pts": 1
        }
      ],
      "explanation": "从声音、动作等非言语信号读出紧张，比只看表面行为更贴近情绪识别。",
      "source": "本站自编 · 情绪情境（情绪识别）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "EQ-037",
      "dimension": "facilitate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：你要在晚自习上背一篇较长的文言文，但现在脑子有点发蒙。哪种做法更有助于开始？",
      "options": [
        {
          "key": "a",
          "text": "先站起来走动几步，等精神好些再背",
          "pts": 1
        },
        {
          "key": "b",
          "text": "先背最熟的一段，用成就感带动状态",
          "pts": 3
        },
        {
          "key": "c",
          "text": "反复告诉自己必须背完，硬撑着继续",
          "pts": 0
        },
        {
          "key": "d",
          "text": "先刷会儿手机放松，等有心情再说",
          "pts": 0
        }
      ],
      "explanation": "用一段熟悉内容唤起积极状态，是情绪促进中让情绪服务于当前任务的做法。",
      "source": "本站自编 · 情绪情境（情绪促进思维）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "EQ-038",
      "dimension": "facilitate",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：班级要办一场联欢会，需要有人想节目创意。你现在心情不错，想让这份好心情帮上忙。较合适的做法是：",
      "options": [
        {
          "key": "a",
          "text": "趁现在灵感多，先把点子都记下来",
          "pts": 3
        },
        {
          "key": "b",
          "text": "等心情平静下来，再认真想节目",
          "pts": 1
        },
        {
          "key": "c",
          "text": "先找同学聊聊，看看大家想要什么",
          "pts": 2
        },
        {
          "key": "d",
          "text": "把创意交给别人，自己负责后勤",
          "pts": 1
        }
      ],
      "explanation": "趁情绪高涨时捕捉灵感，是情绪促进中利用积极情绪拓展思维的做法。",
      "source": "本站自编 · 情绪情境（情绪促进思维）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "EQ-039",
      "dimension": "understand",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：小陈原本很期待运动会，临近比赛却说「不想参加了」。较合理的理解是：",
      "options": [
        {
          "key": "a",
          "text": "期待和紧张可以并存，他未必真想退出",
          "pts": 3
        },
        {
          "key": "b",
          "text": "他可能只是随口一说，不必当真",
          "pts": 1
        },
        {
          "key": "c",
          "text": "他大概是怕输，所以找借口退出",
          "pts": 1
        },
        {
          "key": "d",
          "text": "他也许最近太累了，想休息一下",
          "pts": 1
        }
      ],
      "explanation": "期待与紧张并存的理解，体现了情绪理解中对混合情绪的认识。",
      "source": "本站自编 · 情绪情境（情绪理解）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "EQ-040",
      "dimension": "understand",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：妈妈听说你这次考得不错，却没有像往常那样夸你，只是淡淡说了句「知道了」。较合理的理解是：",
      "options": [
        {
          "key": "a",
          "text": "她可能正忙别的事，平淡不等于不在意",
          "pts": 3
        },
        {
          "key": "b",
          "text": "她大概觉得这次成绩还不够好",
          "pts": 1
        },
        {
          "key": "c",
          "text": "她也许认为考好本就是应该的",
          "pts": 1
        },
        {
          "key": "d",
          "text": "她可能今天心情一般，与成绩无关",
          "pts": 1
        }
      ],
      "explanation": "把平淡反应放在具体情境中理解，体现了情绪理解中情绪成因多样性的认识。",
      "source": "本站自编 · 情绪情境（情绪理解）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "EQ-041",
      "dimension": "manage",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：宿舍熄灯后，室友还在小声说话，你明天还要早起。你感到很烦躁。较合适的做法是：",
      "options": [
        {
          "key": "a",
          "text": "直接大声制止，让他们马上安静",
          "pts": 0
        },
        {
          "key": "b",
          "text": "先深呼吸平复一下，再轻声提醒他们",
          "pts": 3
        },
        {
          "key": "c",
          "text": "蒙上被子忍着，等他们自己停下",
          "pts": 1
        },
        {
          "key": "d",
          "text": "起身去走廊待一会儿再回来睡",
          "pts": 1
        }
      ],
      "explanation": "先调节自身情绪再沟通，是情绪管理中在冲突情境下建设性应对的做法。",
      "source": "本站自编 · 情绪情境（情绪管理）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    },
    {
      "code": "EQ-042",
      "dimension": "manage",
      "subDimension": null,
      "difficulty": null,
      "responseType": "single_choice",
      "stem": "情境：社团活动和考试复习撞了时间，你既不想失约，又担心复习不够，心里很焦虑。较合适的做法是：",
      "options": [
        {
          "key": "a",
          "text": "先列出两边的任务，再决定如何取舍",
          "pts": 3
        },
        {
          "key": "b",
          "text": "先去参加活动，复习的事回来再说",
          "pts": 1
        },
        {
          "key": "c",
          "text": "两边都硬撑着，熬夜把事情做完",
          "pts": 0
        },
        {
          "key": "d",
          "text": "干脆推掉活动，专心复习考试",
          "pts": 1
        }
      ],
      "explanation": "把焦虑转化为列出任务、权衡取舍，是情绪管理中用行动缓解压力的做法。",
      "source": "本站自编 · 情绪情境（情绪管理）",
      "designBasis": "",
      "reviewStatus": "v2_added"
    }
  ],
  "scoringConfig": {
    "position": "Emotional Scenario Assessment（情绪情境判断与理解练习，非标准化情绪智力测验）",
    "noComposite": true,
    "noGapInference": true,
    "shuffle": "seed = fnv1a(sessionId + questionId); score by optionKey"
  }
};
