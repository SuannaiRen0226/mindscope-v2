// MindScope V2.0 — migrated from V1.2 (see tools/migrate-v12.py).
// Generated file: do not hand-edit; re-run the migration script.
import type { BankTest } from "../psychometrics/types";

export const COGNITIVE_BANK: BankTest = {
  "slug": "cognitive",
  "category": "思维与认知",
  "v12Category": "认知能力",
  "name": "认知能力挑战",
  "enName": "Cognitive Abilities Challenge",
  "typeLabel": "表现型任务（有标准答案）",
  "evidenceTier": "理论框架 + 自编题目 · 未经标准化验证",
  "ageMin": 14,
  "minutes": 20,
  "level": "advanced",
  "version": "v2.0.2",
  "purpose": "通过一组短时认知任务，观察你在不同类型的推理与记忆任务上的相对表现，发现自己的认知强项与相对薄弱的任务类型。",
  "theory": "任务设计参照流体推理（fluid reasoning）研究传统中的矩阵/序列推理范式，以及 Baddeley 工作记忆模型中的短时保持与心理操作任务。本题库为本站自行编写，未经过标准化施测。工作记忆维度中区分了「短时保持」任务（原样复现）与「工作记忆」任务（保持的同时进行加工操作），两者在认知心理学中并不等同。",
  "limits": "本题库未经信效度检验与常模建立，因此只能称为「非正式认知评估」。120 道候选题池（每维度 15 题）；经典卷每维度 6 题，标准卷每维度 8 题，进阶卷每维度 10 题（题池每维度 15 题，难度分布 5/5/5）。单个维度的对错仍带有偶然性，请结合整体表现看；难度等级为设计预估，未经题目分析验证；成绩受临场状态、疲劳与设备影响，不代表智力水平，更不能用于选拔或分流。",
  "privacy": "匿名作答。答案只用于当场计分并生成报告，保存在当前页面会话内，不上传、不用于任何其他用途。",
  "scoring": "逐题正误判定（对=1，错=0）；报告总体正确率、各维度答对题数与各难度层级正确率。不换算 IQ，不提供百分位。",
  "dimensions": [
    {
      "key": "logic",
      "name": "逻辑推理",
      "group": null,
      "subConstructs": [],
      "description": "演绎推理：从给定前提推出必然结论，含条件推理与必要/充分条件",
      "displayOrder": 0
    },
    {
      "key": "abstract",
      "name": "抽象推理",
      "group": null,
      "subConstructs": [],
      "description": "识别概念之间的关系结构（类比、归属、关系转换）",
      "displayOrder": 1
    },
    {
      "key": "number",
      "name": "数字推理",
      "group": null,
      "subConstructs": [],
      "description": "发现数列规律、比率与数量关系并外推",
      "displayOrder": 2
    },
    {
      "key": "verbal",
      "name": "语言理解",
      "group": null,
      "subConstructs": [],
      "description": "词义辨析、阅读推断与论证结构识别",
      "displayOrder": 3
    },
    {
      "key": "spatial",
      "name": "空间想象",
      "group": null,
      "subConstructs": [],
      "description": "在头脑中对图形进行旋转、折叠与位置变换",
      "displayOrder": 4
    },
    {
      "key": "memory",
      "name": "工作记忆",
      "group": null,
      "subConstructs": [],
      "description": "短时保持信息并进行心理操作（倒序、重组、加工）",
      "displayOrder": 5
    },
    {
      "key": "pattern",
      "name": "模式识别",
      "group": null,
      "subConstructs": [],
      "description": "从序列与图形矩阵中提取重复、递进或多重规则",
      "displayOrder": 6
    },
    {
      "key": "solve",
      "name": "问题解决",
      "group": null,
      "subConstructs": [],
      "description": "把实际问题转化为可计算的步骤并在约束下求解",
      "displayOrder": 7
    }
  ],
  "questions": [
    {
      "code": "COG-001",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "已知：所有的 A 都是 B，所有的 B 都是 C。\n下列哪项一定正确？",
      "options": [
        {
          "key": "a",
          "text": "所有的 A 都是 C"
        },
        {
          "key": "b",
          "text": "所有的 C 都是 A"
        },
        {
          "key": "c",
          "text": "有些 C 不是 A"
        },
        {
          "key": "d",
          "text": "无法得出任何结论"
        }
      ],
      "answer": 0,
      "explanation": "A 完全包含于 B，B 完全包含于 C，因此 A 必然包含于 C（传递性）。反过来不成立：C 的范围可能大于 A。",
      "source": "本站自编 · 演绎推理（三段论传递性）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-002",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "已知：如果今天下雨，操场就会是湿的。\n现在观察到操场是干的。可以推出什么？",
      "options": [
        {
          "key": "a",
          "text": "今天没有下雨"
        },
        {
          "key": "b",
          "text": "今天下过雨"
        },
        {
          "key": "c",
          "text": "无法得出任何结论"
        },
        {
          "key": "d",
          "text": "操场干湿与下雨无关"
        }
      ],
      "answer": 0,
      "explanation": "这是「否定后件」的有效推理：若下雨则操场湿；操场不湿，因此没有下雨。注意它与「肯定后件」（操场湿就断定下雨）不同，后者无效。",
      "source": "本站自编 · 条件推理（否定后件）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-003",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "规定：「只有年满 18 周岁，才能考取驾照。」\n已知小王已经考取了驾照。下列哪项一定成立？",
      "options": [
        {
          "key": "a",
          "text": "小王已年满 18 周岁"
        },
        {
          "key": "b",
          "text": "年满 18 周岁的人都能考取驾照"
        },
        {
          "key": "c",
          "text": "小王平时经常开车"
        },
        {
          "key": "d",
          "text": "小王是今年才考取的驾照"
        }
      ],
      "answer": 0,
      "explanation": "「只有 P 才 Q」表示 P 是 Q 的必要条件：考取驾照 → 已年满 18 周岁。但年满 18 周岁并不保证能考取驾照（还需通过考试等），故第二项不成立。",
      "source": "本站自编 · 必要条件与充分条件辨析",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-004",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "已知：① 所有进入决赛的选手都通过了半决赛；② 所有通过半决赛的选手都来自各学校的校队；③ 小陈不属于任何校队。\n下列哪项一定正确？",
      "options": [
        {
          "key": "a",
          "text": "小陈没有进入决赛"
        },
        {
          "key": "b",
          "text": "小陈参加了半决赛"
        },
        {
          "key": "c",
          "text": "校队成员都能进入决赛"
        },
        {
          "key": "d",
          "text": "小陈没有参加过任何比赛"
        }
      ],
      "answer": 0,
      "explanation": "由 ①②：决赛选手必为校队成员；小陈不是校队成员（③），由否定后件可知他没有进入决赛。校队成员只是决赛的必要条件而非充分条件，第三项不成立。",
      "source": "本站自编 · 多前提演绎推理",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-005",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "已知三个命题：① 如果 A 成立，那么 B 成立；② 如果 B 成立，那么 C 成立；③ 现在确认 C 不成立。\n下列哪项一定正确？",
      "options": [
        {
          "key": "a",
          "text": "A 不成立"
        },
        {
          "key": "b",
          "text": "A 成立"
        },
        {
          "key": "c",
          "text": "B 可能成立也可能不成立，与题意无关"
        },
        {
          "key": "d",
          "text": "C 不成立与 A、B 无关"
        }
      ],
      "answer": 0,
      "explanation": "由 ② 及 C 不成立，用否定后件得 B 不成立；再由 ① 及 B 不成立，得 A 不成立。这是逆否推理的链式应用。",
      "source": "本站自编 · 条件链与逆否推理",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-006",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "甲、乙、丙三人中只有一人说真话。\n甲说：「乙说的是真话。」\n乙说：「丙说的是假话。」\n丙说：「甲和乙都在说假话。」\n谁说的是真话？",
      "options": [
        {
          "key": "a",
          "text": "甲"
        },
        {
          "key": "b",
          "text": "乙"
        },
        {
          "key": "c",
          "text": "丙"
        },
        {
          "key": "d",
          "text": "三人都在说假话"
        }
      ],
      "answer": 2,
      "explanation": "逐一假设：若甲真，则乙真，与「只有一人真」矛盾；若乙真，则甲的话（乙真）也为真，同样矛盾；若丙真，则甲、乙皆假——乙的话「丙说假话」为假正好与丙真一致，全部条件满足。故说真话的是丙。",
      "source": "本站自编 · 真假话逻辑关系判断",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-007",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "类比推理：\n「猫」与「动物」的关系，与「玫瑰」和下列哪项的关系最接近？",
      "options": [
        {
          "key": "a",
          "text": "花香"
        },
        {
          "key": "b",
          "text": "植物"
        },
        {
          "key": "c",
          "text": "红色"
        },
        {
          "key": "d",
          "text": "花园"
        }
      ],
      "answer": 1,
      "explanation": "猫是动物的一种（下位概念—上位类别关系）；玫瑰是植物的一种，关系结构相同。「花香」「红色」是属性，「花园」是场所，都不是类别归属。",
      "source": "本站自编 · 概念类比（种属关系）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-008",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "下列哪一组词之间是「整体—部分」关系？",
      "options": [
        {
          "key": "a",
          "text": "桌子—木头"
        },
        {
          "key": "b",
          "text": "苹果—水果"
        },
        {
          "key": "c",
          "text": "汽车—轮胎"
        },
        {
          "key": "d",
          "text": "医生—医院"
        }
      ],
      "answer": 2,
      "explanation": "轮胎是汽车的组成部分。桌子—木头是成品与材料；苹果—水果是种属关系；医生—医院是职业与场所，均非整体—部分。",
      "source": "本站自编 · 关系识别（整体—部分）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-009",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "类比推理：\n「手指」与「手」的关系，与「书页」和下列哪项的关系最接近？",
      "options": [
        {
          "key": "a",
          "text": "文字"
        },
        {
          "key": "b",
          "text": "书"
        },
        {
          "key": "c",
          "text": "纸张"
        },
        {
          "key": "d",
          "text": "阅读"
        }
      ],
      "answer": 1,
      "explanation": "手指是手的组成部分，书页是书的组成部分，同为「部分—整体」关系。「纸张」是材料，「文字」是书页上的内容，「阅读」是活动。",
      "source": "本站自编 · 概念类比（部分—整体）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-010",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "类比推理：\n「温度计」与「温度」的关系，与「秤」和下列哪项的关系最接近？",
      "options": [
        {
          "key": "a",
          "text": "菜市场"
        },
        {
          "key": "b",
          "text": "重量"
        },
        {
          "key": "c",
          "text": "指针"
        },
        {
          "key": "d",
          "text": "厨房"
        }
      ],
      "answer": 1,
      "explanation": "温度计是测量温度的工具，秤是测量重量的工具，同为「测量工具—被测对象」关系。指针是秤的部件，菜市场、厨房是场所。",
      "source": "本站自编 · 概念类比（功能关系）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-011",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "「凝视」与「注视」是一对同义词。\n下列哪一对词的关系与之相同？",
      "options": [
        {
          "key": "a",
          "text": "快乐—悲伤"
        },
        {
          "key": "b",
          "text": "犹豫—迟疑"
        },
        {
          "key": "c",
          "text": "医生—病人"
        },
        {
          "key": "d",
          "text": "下雨—潮湿"
        }
      ],
      "answer": 1,
      "explanation": "犹豫与迟疑意义相近，同为同义关系。快乐—悲伤是反义；医生—病人是职业与服务对象；下雨—潮湿是因果。",
      "source": "本站自编 · 抽象关系识别（同义关系）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-012",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "观察三组词的分类规律：\n第一组：苹果、香蕉、葡萄\n第二组：白菜、萝卜、土豆\n第三组：鸡、鸭、？\n「？」处填入下列哪项，才能使第三组与前两组遵循同一种分类方式？",
      "options": [
        {
          "key": "a",
          "text": "鸡蛋"
        },
        {
          "key": "b",
          "text": "鹅"
        },
        {
          "key": "c",
          "text": "池塘"
        },
        {
          "key": "d",
          "text": "农民"
        }
      ],
      "answer": 1,
      "explanation": "第一组同为水果，第二组同为蔬菜，因此第三组应同为家禽：鸡、鸭、鹅。鸡蛋是产物，池塘是场所，农民是人，均不属于家禽类别。",
      "source": "本站自编 · 复杂关系归纳（类别归属）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-013",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n1，1，2，3，5，8，？",
      "options": [
        {
          "key": "a",
          "text": "11"
        },
        {
          "key": "b",
          "text": "12"
        },
        {
          "key": "c",
          "text": "13"
        },
        {
          "key": "d",
          "text": "15"
        }
      ],
      "answer": 2,
      "explanation": "从第三项起，每一项等于前两项之和：2=1+1，3=1+2，5=2+3，8=3+5，所以下一项为 5+8=13（斐波那契数列）。",
      "source": "本站自编 · 数列规律（递推）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-014",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n2，5，11，23，47，？",
      "options": [
        {
          "key": "a",
          "text": "93"
        },
        {
          "key": "b",
          "text": "94"
        },
        {
          "key": "c",
          "text": "95"
        },
        {
          "key": "d",
          "text": "96"
        }
      ],
      "answer": 2,
      "explanation": "相邻差依次为 3、6、12、24，每次翻倍，下一差为 48，故下一项为 47+48=95。也可看作每项 = 前项×2+1。",
      "source": "本站自编 · 数列规律（差数列递进）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-015",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n1，2，6，24，120，？",
      "options": [
        {
          "key": "a",
          "text": "560"
        },
        {
          "key": "b",
          "text": "600"
        },
        {
          "key": "c",
          "text": "720"
        },
        {
          "key": "d",
          "text": "840"
        }
      ],
      "answer": 2,
      "explanation": "相邻两项的倍数依次为 ×2、×3、×4、×5，下一步 ×6：120×6=720。",
      "source": "本站自编 · 多级数列（倍数递进）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-016",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "某商品先降价 20%，过了一段时间又涨价 20%。\n最终价格与原价相比：",
      "options": [
        {
          "key": "a",
          "text": "不变"
        },
        {
          "key": "b",
          "text": "高了 4%"
        },
        {
          "key": "c",
          "text": "低了 4%"
        },
        {
          "key": "d",
          "text": "低了 2%"
        }
      ],
      "answer": 2,
      "explanation": "设原价为 100：降价 20% 后为 80，再涨价 20% 是在 80 的基础上加 16，得 96，比原价低 4%。两次百分比的基数不同，不能相互抵消。",
      "source": "本站自编 · 比率与数量关系（百分比基数）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-017",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n3，7，16，35，74，？",
      "options": [
        {
          "key": "a",
          "text": "148"
        },
        {
          "key": "b",
          "text": "150"
        },
        {
          "key": "c",
          "text": "153"
        },
        {
          "key": "d",
          "text": "155"
        }
      ],
      "answer": 2,
      "explanation": "后项 = 前项×2 + k，其中 k 依次为 1、2、3、4：3×2+1=7，7×2+2=16，16×2+3=35，35×2+4=74，因此下一项为 74×2+5=153。",
      "source": "本站自编 · 多级数列（递推加项）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-018",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "一个数先加上 3，再乘以 2，再减去 4，得到的结果是 20。\n这个数原来是多少？",
      "options": [
        {
          "key": "a",
          "text": "8"
        },
        {
          "key": "b",
          "text": "9"
        },
        {
          "key": "c",
          "text": "10"
        },
        {
          "key": "d",
          "text": "11"
        }
      ],
      "answer": 1,
      "explanation": "逆向运算：(20+4)÷2−3 = 9。验算：9+3=12，12×2=24，24−4=20，正确。多步骤运算的逆推是工作记忆与算术推理的结合。",
      "source": "本站自编 · 多步骤数学推理（逆运算）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-019",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "下列词语中，与「审慎」意思最接近的是：",
      "options": [
        {
          "key": "a",
          "text": "谨慎小心"
        },
        {
          "key": "b",
          "text": "严格审查"
        },
        {
          "key": "c",
          "text": "神秘莫测"
        },
        {
          "key": "d",
          "text": "独自一人"
        }
      ],
      "answer": 0,
      "explanation": "「审慎」指做事周密而谨慎。「审查」只是字形相近；「慎独」是另一概念，指独处时仍谨慎自律，与本题问法不同。",
      "source": "本站自编 · 语义关系（近义词辨析）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-020",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "成语「望洋兴叹」最接近的含义是：",
      "options": [
        {
          "key": "a",
          "text": "面对壮观的景象发出赞叹"
        },
        {
          "key": "b",
          "text": "看到大海时心情非常激动"
        },
        {
          "key": "c",
          "text": "因自身力量有限、面对大事而感到无可奈何"
        },
        {
          "key": "d",
          "text": "后悔自己错过了好机会"
        }
      ],
      "answer": 2,
      "explanation": "「望洋兴叹」原指在伟大事物面前感叹自己的渺小，引申为做事时因力量不够或条件不足而感到无可奈何。它强调的是能力与条件所限，而非单纯赞叹或后悔。",
      "source": "本站自编 · 语义关系（成语理解）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-021",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "阅读短文，回答问题：\n一项调查发现，经常阅读长文本的人，在阅读理解测试中的平均得分高于主要阅读碎片化内容的人。但研究者指出，这并不能证明读长文本直接导致了理解力更强。\n研究者的保留态度，最可能基于什么考虑？",
      "options": [
        {
          "key": "a",
          "text": "长文本的价格通常更高"
        },
        {
          "key": "b",
          "text": "两组人在阅读习惯之外可能本就存在差异（如教育背景），相关关系不等于因果关系"
        },
        {
          "key": "c",
          "text": "理解测试的题目太难了"
        },
        {
          "key": "d",
          "text": "碎片化内容同样具有阅读价值"
        }
      ],
      "answer": 1,
      "explanation": "观察性调查只能显示相关：两组人可能在教育背景、阅读动机等方面本就不同，这些混杂因素同样可以解释分数差异。要确立因果，需要控制变量的实验设计。",
      "source": "本站自编 · 阅读理解（相关与因果）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-022",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "阅读短文，回答问题：\n有人认为，玩电子游戏必然导致青少年成绩下降。但一项追踪调查显示，不少学生是在成绩已经开始下降之后，才逐渐沉迷于游戏的。\n这段话主要使用了哪种反驳方式？",
      "options": [
        {
          "key": "a",
          "text": "列举个别反例"
        },
        {
          "key": "b",
          "text": "指出因果方向可能正好相反"
        },
        {
          "key": "c",
          "text": "质疑调查样本太小"
        },
        {
          "key": "d",
          "text": "把话题转移到游戏的益处"
        }
      ],
      "answer": 1,
      "explanation": "原观点假定「游戏 → 成绩下降」；调查显示时间顺序可能是「成绩下降 → 沉迷游戏」，即因果方向可能倒置。这不是举个别反例，也未涉及样本大小。",
      "source": "本站自编 · 论证结构（因果倒置）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-023",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "句子：「除非完成缴费，否则不能参加考试。」\n下列哪项与这句话的意思等值？",
      "options": [
        {
          "key": "a",
          "text": "只要完成缴费，就一定能参加考试"
        },
        {
          "key": "b",
          "text": "如果参加了考试，就说明已经完成缴费"
        },
        {
          "key": "c",
          "text": "没缴费的人以前参加过考试"
        },
        {
          "key": "d",
          "text": "完成缴费是参加考试的充分条件"
        }
      ],
      "answer": 1,
      "explanation": "「除非 P，否则不 Q」等值于「Q → P」：缴费是参加考试的必要条件（而非充分条件——缴了费也可能因其他原因不能参加）。故「参加了考试 → 已缴费」成立。",
      "source": "本站自编 · 语言逻辑（必要条件句式）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-024",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "概念辨析：「近因效应」指人们在评价一个人时，最后出现的信息对印象形成的影响更大。\n下列哪种情形符合近因效应？",
      "options": [
        {
          "key": "a",
          "text": "老师根据开学第一周的表现，认定某个学生一直很马虎"
        },
        {
          "key": "b",
          "text": "老师原本觉得某个学生表现一般，看了他最近一次认真的作业后，明显改观了评价"
        },
        {
          "key": "c",
          "text": "学生因为第一印象不好，此后一直回避某位老师"
        },
        {
          "key": "d",
          "text": "评价者只记得中间几次表现，对开头和结尾都没印象"
        }
      ],
      "answer": 1,
      "explanation": "近因效应强调「最近、最后的信息」权重更大：老师因最近一次表现而修正整体评价，正是这一效应。第一项是与之相对的「首因效应」。",
      "source": "本站自编 · 隐含条件识别（定义应用）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-025",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "如下图所示，把一张正方形纸先左右对折一次，再上下对折一次，叠成原来四分之一大小的正方形，然后在叠好的小正方形的正中央打一个圆孔。\n把纸完全展开后，纸上的孔是怎样分布的？",
      "options": [
        {
          "key": "a",
          "text": "1 个孔，位于纸的正中央"
        },
        {
          "key": "b",
          "text": "4 个孔，分别位于纸的四个区域的中心"
        },
        {
          "key": "c",
          "text": "2 个孔，左右对称分布"
        },
        {
          "key": "d",
          "text": "8 个孔，沿纸的边缘分布"
        }
      ],
      "answer": 1,
      "explanation": "两次对折后纸叠成 4 层，小正方形中央对应原纸每个四分之一区域的中心。在 4 层叠合处打一个孔会同时穿透 4 层，展开后得到 4 个孔，分别位于纸的四个区域的中心。本题已指明打孔位置（叠好后的正中央），不存在旧版本中「一角」指代不明的问题。",
      "source": "本站自编 · 空间折叠（V1.1 重新设计，明确打孔位置）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true,
      "svg": {
        "type": "paperFold",
        "folds": [
          "vertical",
          "horizontal"
        ],
        "punch": {
          "x": "center",
          "y": "center"
        },
        "cells": 2
      }
    },
    {
      "code": "COG-026",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "如下图所示，图中左端为原图（蓝色三角形 + 橙色圆点）。\n将原图绕中心顺时针旋转 90° 后，得到的图形是哪个？",
      "options": [
        {
          "key": "a",
          "text": "图 A"
        },
        {
          "key": "b",
          "text": "图 B"
        },
        {
          "key": "c",
          "text": "图 C"
        },
        {
          "key": "d",
          "text": "图 D"
        }
      ],
      "answer": 0,
      "explanation": "顺时针旋转 90°：原在左上的三角形转到右上，圆点由右侧中部（42,30）转到下部中央（30,42），即图 A。图 B 是左右镜像（圆点位置不对），图 C 是旋转 180°，图 D 是逆时针旋转 90°。旋转与镜像的区别在于：镜像不能通过任何旋转得到。",
      "source": "本站自编 · 图形旋转（SVG 图形题）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true,
      "svg": {
        "type": "rotate",
        "shape": "triangle-dot",
        "angle": 90,
        "direction": "cw"
      }
    },
    {
      "code": "COG-027",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "一个标准骰子中，1 的对面是 6，2 的对面是 5。\n那么 3 的对面是几？",
      "options": [
        {
          "key": "a",
          "text": "4"
        },
        {
          "key": "b",
          "text": "2"
        },
        {
          "key": "c",
          "text": "6"
        },
        {
          "key": "d",
          "text": "无法确定"
        }
      ],
      "answer": 0,
      "explanation": "骰子的六个面数字为 1–6。已知两组相对面（1–6、2–5）后，剩下的两个数字 3 和 4 只能互为相对面。这也符合标准骰子「相对面之和为 7」的规律。",
      "source": "本站自编 · 立体图形相对面判断",
      "designBasis": "",
      "reviewStatus": "v2_revised",
      "classic": true,
      "svg": {
        "type": "cubeNet",
        "layout": "cross"
      }
    },
    {
      "code": "COG-028",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "小明面朝北方站立。他先向左转一次，再向后转一次。\n此时他面朝哪个方向？",
      "options": [
        {
          "key": "a",
          "text": "北方"
        },
        {
          "key": "b",
          "text": "南方"
        },
        {
          "key": "c",
          "text": "东方"
        },
        {
          "key": "d",
          "text": "西方"
        }
      ],
      "answer": 2,
      "explanation": "面朝北向左转 → 面朝西；再向后转（转身 180°）→ 面朝东。逐步在头脑中更新朝向，是空间定向的基本任务。",
      "source": "本站自编 · 空间位置判断（朝向变换）",
      "designBasis": "",
      "reviewStatus": "v2_revised",
      "classic": true,
      "svg": {
        "type": "compass",
        "startBearing": 0,
        "turns": [
          {
            "kind": "left"
          },
          {
            "kind": "back"
          }
        ]
      }
    },
    {
      "code": "COG-029",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "如下图所示，一个正方体纸盒的展开图呈十字形：中心一格，上、下、左、右各连一格，右方那一格的右侧再连一格，共 6 格。\n折叠成正方体后，若以中心格为底面，那么与「右方格」相对的面是哪一格？",
      "options": [
        {
          "key": "a",
          "text": "上方格"
        },
        {
          "key": "b",
          "text": "下方格"
        },
        {
          "key": "c",
          "text": "左方格"
        },
        {
          "key": "d",
          "text": "最右侧的那一格"
        }
      ],
      "answer": 2,
      "explanation": "折叠时：右方格竖起为东侧面，左方格竖起为西侧面，东、西正好相对，故右方格的对面是左方格。最右侧格会翻折到顶部，与中心格（底面）相对；上、下方格则互为相对面。",
      "source": "本站自编 · 立体图形展开与相对面",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true,
      "svg": {
        "type": "cubeNet",
        "layout": "cross",
        "centerLabel": "底",
        "rightLabel": "右方格"
      }
    },
    {
      "code": "COG-030",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "一个箭头起初指向东北方向。先将它顺时针旋转 135°，再逆时针旋转 90°。\n最后箭头指向哪个方向？",
      "options": [
        {
          "key": "a",
          "text": "北方"
        },
        {
          "key": "b",
          "text": "东方"
        },
        {
          "key": "c",
          "text": "南方"
        },
        {
          "key": "d",
          "text": "西方"
        }
      ],
      "answer": 1,
      "explanation": "以顺时针为正：东北（45°）顺时针转 135° 后指向正南（180°）；再逆时针转 90°，指向正东（90°）。也可以合并计算：净旋转 = 顺时针 45°，东北顺时针转 45° 即正东。",
      "source": "本站自编 · 图形旋转（角度合成）",
      "designBasis": "",
      "reviewStatus": "v2_revised",
      "classic": true,
      "svg": {
        "type": "compass",
        "startBearing": 45,
        "turns": [
          {
            "kind": "cw",
            "deg": 135
          },
          {
            "kind": "ccw",
            "deg": 90
          }
        ]
      }
    },
    {
      "code": "COG-031",
      "dimension": "memory",
      "subDimension": "工作记忆操作（倒序）",
      "difficulty": "basic",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上出现的数字序列，倒序排列是：",
      "options": [
        {
          "key": "a",
          "text": "2937"
        },
        {
          "key": "b",
          "text": "2973"
        },
        {
          "key": "c",
          "text": "2397"
        },
        {
          "key": "d",
          "text": "7392"
        }
      ],
      "answer": 0,
      "explanation": "原序列为 7-3-9-2，倒序即从最后一个数字读起：2-9-3-7。这类任务要求在保持信息的同时进行倒序操作，属于工作记忆任务，而非单纯的短时复现。",
      "source": "本站自编 · 数字倒序（工作记忆操作任务）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true,
      "stimulus": "7 3 9 2",
      "stimulusClass": null,
      "kind": "工作记忆（保持+倒序操作）"
    },
    {
      "code": "COG-032",
      "dimension": "memory",
      "subDimension": "短时保持",
      "difficulty": "basic",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上依次出现了四个词，其中第三个词是：",
      "options": [
        {
          "key": "a",
          "text": "月"
        },
        {
          "key": "b",
          "text": "山"
        },
        {
          "key": "c",
          "text": "风"
        },
        {
          "key": "d",
          "text": "桥"
        }
      ],
      "answer": 1,
      "explanation": "出现的顺序为：桥（第 1）、月（第 2）、山（第 3）、风（第 4），第三个是「山」。这类只要求原样保持与提取的任务属于短时记忆；它与需要同时加工信息的工作记忆并不完全等同。",
      "source": "本站自编 · 序列位置记忆（短时保持任务）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true,
      "stimulus": "桥 月 山 风",
      "stimulusClass": "words",
      "kind": "短时保持（序列位置）"
    },
    {
      "code": "COG-033",
      "dimension": "memory",
      "subDimension": "工作记忆操作（倒序）",
      "difficulty": "medium",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上出现的数字序列，倒序排列是：",
      "options": [
        {
          "key": "a",
          "text": "36184"
        },
        {
          "key": "b",
          "text": "31684"
        },
        {
          "key": "c",
          "text": "36814"
        },
        {
          "key": "d",
          "text": "48163"
        }
      ],
      "answer": 0,
      "explanation": "原序列为 4-8-1-6-3，倒序为 3-6-1-8-4。序列变长后，倒序操作对工作记忆容量的要求明显提高，中段数字最容易出错。",
      "source": "本站自编 · 数字倒序（5 位，工作记忆操作任务）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true,
      "stimulus": "4 8 1 6 3",
      "stimulusClass": null,
      "kind": "工作记忆（保持+倒序操作）"
    },
    {
      "code": "COG-034",
      "dimension": "memory",
      "subDimension": "工作记忆操作（重组）",
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "请在心里完成以下操作（不要写下来）：\n记住三个数：5、9、4。把每个数都加上 2，再把得到的三个数从大到小排列。\n排列结果是：",
      "options": [
        {
          "key": "a",
          "text": "11，7，6"
        },
        {
          "key": "b",
          "text": "7，11，6"
        },
        {
          "key": "c",
          "text": "11，9，4"
        },
        {
          "key": "d",
          "text": "9，7，6"
        }
      ],
      "answer": 0,
      "explanation": "原数加 2 后为 7、11、6，从大到小排列为 11、7、6。任务要求同时保持原始信息并对其加工（加法 + 排序），是典型的工作记忆操作。",
      "source": "本站自编 · 信息保持与操作（心算加工）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-035",
      "dimension": "memory",
      "subDimension": "工作记忆操作（重组）",
      "difficulty": "hard",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上出现了四个字母。把它们按字母表顺序（A→Z）重新排列，结果是：",
      "options": [
        {
          "key": "a",
          "text": "D K M R"
        },
        {
          "key": "b",
          "text": "K D M R"
        },
        {
          "key": "c",
          "text": "D M K R"
        },
        {
          "key": "d",
          "text": "R M K D"
        }
      ],
      "answer": 0,
      "explanation": "四个字母为 K、M、D、R，按字母表顺序排列为 D、K、M、R。保持的同时按规则重组，属于工作记忆中的信息操作成分。",
      "source": "本站自编 · 字母序列重组（工作记忆操作任务）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true,
      "stimulus": "K M D R",
      "stimulusClass": null,
      "kind": "工作记忆（保持+重组）"
    },
    {
      "code": "COG-036",
      "dimension": "memory",
      "subDimension": "工作记忆操作（倒序）",
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "请在心里分步完成（不要写下来）：\n记住三个数：8、3、6。\n第一步：把每个数都乘以 2；第二步：把得到的三个数倒序排列。\n最终的序列是：",
      "options": [
        {
          "key": "a",
          "text": "12，6，16"
        },
        {
          "key": "b",
          "text": "16，6，12"
        },
        {
          "key": "c",
          "text": "6，12，16"
        },
        {
          "key": "d",
          "text": "12，16，6"
        }
      ],
      "answer": 0,
      "explanation": "8、3、6 各乘以 2 得 16、6、12；再倒序排列得 12、6、16。两步加工叠加保持要求，是六题中对工作记忆负荷最高的一题。",
      "source": "本站自编 · 多步骤信息处理（工作记忆）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-037",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "如下图所示，找规律，选出问号处的图形：\n○ △ □ ○ △ □ ○ △ ？",
      "options": [
        {
          "key": "a",
          "text": "□"
        },
        {
          "key": "b",
          "text": "△"
        },
        {
          "key": "c",
          "text": "○"
        },
        {
          "key": "d",
          "text": "◇"
        }
      ],
      "answer": 0,
      "explanation": "序列以「○ △ □」为一组循环重复：第三组为 ○、△、□，所以问号处是 □。",
      "source": "本站自编 · 序列关系（循环规律）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true,
      "svg": {
        "type": "sequence",
        "items": [
          "circle",
          "triangle",
          "square",
          "circle",
          "triangle",
          "square",
          "circle",
          "triangle",
          "?"
        ]
      }
    },
    {
      "code": "COG-038",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "如下图所示，找规律，选出问号处的图形：\n△ △ ○ △ △ ○ △ △ ？",
      "options": [
        {
          "key": "a",
          "text": "△"
        },
        {
          "key": "b",
          "text": "○"
        },
        {
          "key": "c",
          "text": "□"
        },
        {
          "key": "d",
          "text": "◇"
        }
      ],
      "answer": 1,
      "explanation": "序列以「△ △ ○」为一组循环：第三组已出现 △、△，问号处应为 ○。",
      "source": "本站自编 · 序列关系（循环规律）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true,
      "svg": {
        "type": "sequence",
        "items": [
          "triangle",
          "triangle",
          "circle",
          "triangle",
          "triangle",
          "circle",
          "triangle",
          "triangle",
          "?"
        ]
      }
    },
    {
      "code": "COG-039",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的字母：\nA，C，F，J，O，？",
      "options": [
        {
          "key": "a",
          "text": "T"
        },
        {
          "key": "b",
          "text": "U"
        },
        {
          "key": "c",
          "text": "V"
        },
        {
          "key": "d",
          "text": "S"
        }
      ],
      "answer": 1,
      "explanation": "相邻字母在字母表中的间隔依次为 +2、+3、+4、+5：A→C→F→J→O，下一步应 +6，O 之后的第 6 个字母是 U。",
      "source": "本站自编 · 序列关系（间隔递进）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-040",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的字母：\nA，Z，B，Y，C，X，D，？",
      "options": [
        {
          "key": "a",
          "text": "E"
        },
        {
          "key": "b",
          "text": "V"
        },
        {
          "key": "c",
          "text": "W"
        },
        {
          "key": "d",
          "text": "U"
        }
      ],
      "answer": 2,
      "explanation": "这是两列交错序列：奇数位为 A、B、C、D（正序），偶数位为 Z、Y、X（逆序），下一位是偶数位，应接 X 之后的逆序字母 W。",
      "source": "本站自编 · 序列关系（双列交错）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-041",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "观察图中 3×3 图形矩阵的规律，右下角「？」处应填入：",
      "options": [
        {
          "key": "a",
          "text": "空心三角形"
        },
        {
          "key": "b",
          "text": "实心三角形"
        },
        {
          "key": "c",
          "text": "空心圆形"
        },
        {
          "key": "d",
          "text": "空心方形"
        }
      ],
      "answer": 0,
      "explanation": "两条规律同时成立：① 每一行都包含圆形、三角形、方形各一个——第三行已有方形和圆形，缺三角形；② 每一行恰有一个实心图形，且实心位置逐行右移（第 2 列 → 第 3 列 → 第 1 列），第三行的实心图形在第 1 列（方形），故问号处应为不带填充的空心三角形。",
      "source": "本站自编 · 图形矩阵（多重规律，SVG 图形题）",
      "designBasis": "",
      "reviewStatus": "v2_revised",
      "classic": true,
      "svg": {
        "type": "matrix3x3",
        "cells": [
          [
            "circle:hollow",
            "triangle:solid",
            "square:hollow"
          ],
          [
            "triangle:hollow",
            "square:hollow",
            "circle:solid"
          ],
          [
            "square:solid",
            "circle:hollow",
            "?"
          ]
        ]
      }
    },
    {
      "code": "COG-042",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n3，6，5，10，9，18，17，？",
      "options": [
        {
          "key": "a",
          "text": "33"
        },
        {
          "key": "b",
          "text": "34"
        },
        {
          "key": "c",
          "text": "35"
        },
        {
          "key": "d",
          "text": "36"
        }
      ],
      "answer": 1,
      "explanation": "规律为交替操作：×2、−1、×2、−1……：3×2=6，6−1=5，5×2=10，10−1=9，9×2=18，18−1=17，下一步 ×2 得 34。单一差值法在这里会失效，需要识别交替的多重规律。",
      "source": "本站自编 · 多重规律（交替运算）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-043",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "文具店里，铅笔每支 3 元，笔记本每本 5 元。\n小林买了 7 件文具（铅笔和笔记本），一共花了 29 元。他买了几本笔记本？",
      "options": [
        {
          "key": "a",
          "text": "2 本"
        },
        {
          "key": "b",
          "text": "3 本"
        },
        {
          "key": "c",
          "text": "4 本"
        },
        {
          "key": "d",
          "text": "5 本"
        }
      ],
      "answer": 2,
      "explanation": "设笔记本 x 本，则铅笔 (7−x) 支：5x + 3(7−x) = 29，解得 2x = 8，x = 4。验算：4×5 + 3×3 = 29，正确。",
      "source": "本站自编 · 现实问题建模（列方程）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-044",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "小华排队买票，他前面有 7 人，后面有 5 人。\n这一队一共有多少人？",
      "options": [
        {
          "key": "a",
          "text": "11 人"
        },
        {
          "key": "b",
          "text": "12 人"
        },
        {
          "key": "c",
          "text": "13 人"
        },
        {
          "key": "d",
          "text": "14 人"
        }
      ],
      "answer": 2,
      "explanation": "总人数 = 前面 7 人 + 小华本人 1 人 + 后面 5 人 = 13 人。这类题目最常见的错误是漏算本人。",
      "source": "本站自编 · 信息约束下的计数",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-045",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "父亲现在的年龄是儿子的 4 倍。10 年后，父亲的年龄是儿子的 2.5 倍。\n儿子现在几岁？",
      "options": [
        {
          "key": "a",
          "text": "8 岁"
        },
        {
          "key": "b",
          "text": "10 岁"
        },
        {
          "key": "c",
          "text": "12 岁"
        },
        {
          "key": "d",
          "text": "15 岁"
        }
      ],
      "answer": 1,
      "explanation": "设儿子现在 s 岁，父亲 4s 岁。10 年后：4s+10 = 2.5(s+10)，即 4s+10 = 2.5s+25，1.5s = 15，s = 10。验算：父亲 40 岁，10 年后 50 岁与 20 岁，恰为 2.5 倍。",
      "source": "本站自编 · 现实问题建模（年龄问题）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-046",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "笼子里鸡和兔一共 12 只，脚一共 34 只。\n兔有几只？",
      "options": [
        {
          "key": "a",
          "text": "4 只"
        },
        {
          "key": "b",
          "text": "5 只"
        },
        {
          "key": "c",
          "text": "6 只"
        },
        {
          "key": "d",
          "text": "7 只"
        }
      ],
      "answer": 1,
      "explanation": "设兔 x 只，则鸡 (12−x) 只：4x + 2(12−x) = 34，解得 2x = 10，x = 5。验算：5 只兔 20 只脚，7 只鸡 14 只脚，共 34 只，正确。",
      "source": "本站自编 · 现实问题建模（鸡兔同笼）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-047",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "一项工程，甲单独完成需要 6 天，乙单独完成需要 8 天。\n两人合作 2 天后，完成了整项工程的几分之几？",
      "options": [
        {
          "key": "a",
          "text": "5/12"
        },
        {
          "key": "b",
          "text": "7/12"
        },
        {
          "key": "c",
          "text": "1/2"
        },
        {
          "key": "d",
          "text": "2/3"
        }
      ],
      "answer": 1,
      "explanation": "甲每天完成 1/6，乙每天完成 1/8，合作每天完成 1/6+1/8 = 7/24。两天完成 2 × 7/24 = 7/12。关键是先把「天数」转化为「每天的工作量」。",
      "source": "本站自编 · 多步骤决策（工程问题建模）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-048",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "某班共有 40 名学生。订阅杂志 A 的有 20 人，订阅杂志 B 的有 15 人，两种都订阅的有 6 人。\n两种都没有订阅的有多少人？",
      "options": [
        {
          "key": "a",
          "text": "9 人"
        },
        {
          "key": "b",
          "text": "11 人"
        },
        {
          "key": "c",
          "text": "13 人"
        },
        {
          "key": "d",
          "text": "5 人"
        }
      ],
      "answer": 1,
      "explanation": "至少订阅一种的人数 = 20 + 15 − 6 = 29（都订的 6 人被重复计算了一次，需减去）。两种都没订的 = 40 − 29 = 11 人。这是容斥原理的基本应用。",
      "source": "本站自编 · 信息约束下的求解（容斥原理）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": true
    },
    {
      "code": "COG-049",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "已知：① 所有通过初试的人都收到了复试通知；② 小李没有收到复试通知。\n下列哪项一定正确？",
      "options": [
        {
          "key": "a",
          "text": "小李通过了初试但放弃了复试"
        },
        {
          "key": "b",
          "text": "小李没有通过初试"
        },
        {
          "key": "c",
          "text": "通知可能在传递中遗漏"
        },
        {
          "key": "d",
          "text": "小李通过了初试"
        }
      ],
      "answer": 1,
      "explanation": "由①：通过初试 → 收到通知。小李没收到通知，由否定后件可知他没有通过初试。",
      "source": "本站自编 · 多前提推理（否定后件）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-050",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "已知：如果明天不下雨，我们就去郊游。\n结果明天我们没有去郊游。下列哪项可以推出？",
      "options": [
        {
          "key": "a",
          "text": "明天下雨了"
        },
        {
          "key": "b",
          "text": "明天天气晴朗"
        },
        {
          "key": "c",
          "text": "郊游取消是因为有人生病"
        },
        {
          "key": "d",
          "text": "无法推出任何结论"
        }
      ],
      "answer": 0,
      "explanation": "原命题为「不下雨 → 去郊游」。没有去郊游（否定后件），可推出并非「不下雨」，即明天下雨了。至于取消的原因，题目并未给出，不能臆测。",
      "source": "本站自编 · 条件推理（否定后件）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-051",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "小张、小王、小李三人中有一人是医生，其余两人不是。\n小张说：「我是医生。」\n小王说：「我不是医生。」\n小李说：「小张不是医生。」\n三人中只有一人说的是真话。谁是医生？",
      "options": [
        {
          "key": "a",
          "text": "小张"
        },
        {
          "key": "b",
          "text": "小王"
        },
        {
          "key": "c",
          "text": "小李"
        },
        {
          "key": "d",
          "text": "无法确定"
        }
      ],
      "answer": 1,
      "explanation": "逐一检验：若小张是医生，则小张与小王（「我不是医生」）都说了真话，共两人真，矛盾；若小李是医生，则小王与小李都说了真话，矛盾；若小王是医生，则只有小李的话为真，其余为假，恰好一人真。故医生是小王。",
      "source": "本站自编 · 真假命题判断",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-052",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "已知：有些参加社团的学生同时是班干部；所有班干部都要参加周一例会。\n下列哪项一定正确？",
      "options": [
        {
          "key": "a",
          "text": "所有参加社团的学生都要参加例会"
        },
        {
          "key": "b",
          "text": "有些参加社团的学生要参加周一例会"
        },
        {
          "key": "c",
          "text": "班干部都参加了社团"
        },
        {
          "key": "d",
          "text": "没有参加社团的学生不用参加例会"
        }
      ],
      "answer": 1,
      "explanation": "存在既参加社团又是班干部的学生，他们作为班干部必须参加例会，因此「有些参加社团的学生要参加例会」必然成立。其余选项都超出了前提给出的范围。",
      "source": "本站自编 · 逻辑关系（存在命题与全称命题结合）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-053",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "某公司认为：自从启用新考勤系统后，迟到人数下降了，所以新考勤系统提高了员工的守时意识。\n下列哪项如果属实，最能削弱这一结论？",
      "options": [
        {
          "key": "a",
          "text": "新考勤系统的采购价格较高"
        },
        {
          "key": "b",
          "text": "同期公司把上班时间推迟了 30 分钟"
        },
        {
          "key": "c",
          "text": "有少数员工表示不喜欢新系统"
        },
        {
          "key": "d",
          "text": "迟到人数下降后又略有回升"
        }
      ],
      "answer": 1,
      "explanation": "上班时间推迟本身就能解释迟到人数下降，构成对原结论的替代解释，从而削弱「是新系统提高了守时意识」这一因果归因。其余选项与因果关系无关或影响很弱。",
      "source": "本站自编 · 复杂论证（削弱与替代解释）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-054",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "命题「只有 P，才 Q」在下列哪种情况下为假？",
      "options": [
        {
          "key": "a",
          "text": "P 发生而 Q 不发生"
        },
        {
          "key": "b",
          "text": "P 和 Q 都不发生"
        },
        {
          "key": "c",
          "text": "Q 发生而 P 不发生"
        },
        {
          "key": "d",
          "text": "P 和 Q 都发生"
        }
      ],
      "answer": 2,
      "explanation": "「只有 P 才 Q」等值于「Q → P」：P 是 Q 的必要条件。它为假的唯一情形是 Q 发生了而 P 没有发生（有 Q 无 P）。",
      "source": "本站自编 · 条件推理（必要条件的否定）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-055",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "一组图形的边数依次为：3、4、5、6（三角形、正方形、五边形、六边形）。\n按此规律，下一个图形应是：",
      "options": [
        {
          "key": "a",
          "text": "七边形"
        },
        {
          "key": "b",
          "text": "八边形"
        },
        {
          "key": "c",
          "text": "圆形"
        },
        {
          "key": "d",
          "text": "六边形"
        }
      ],
      "answer": 0,
      "explanation": "规律只与边数有关：每一步边数加 1，与具体图形名称无关。6 的下一个是 7，即七边形。本题不依赖文字知识，考察的是从具体图形中抽取数量规则。",
      "source": "本站自编 · 非语言抽象规则（图形数量规律）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-056",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "类比推理：\n「医生」与「病人」的关系，与「教师」和下列哪项的关系最接近？",
      "options": [
        {
          "key": "a",
          "text": "学校"
        },
        {
          "key": "b",
          "text": "学生"
        },
        {
          "key": "c",
          "text": "课本"
        },
        {
          "key": "d",
          "text": "家长"
        }
      ],
      "answer": 1,
      "explanation": "医生为病人提供诊疗服务，教师为学生提供教学服务，同为「服务提供者—服务对象」关系。学校是场所，课本是工具，家长是另一类关系人。",
      "source": "本站自编 · 概念类比（服务关系）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-057",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "符号按组排列，每组是上一组整体左移一位（第一个移到最后）：\n△ □ ○ ｜ □ ○ △ ｜ ○ △ □ ｜ ？\n第四组应是：",
      "options": [
        {
          "key": "a",
          "text": "○ □ △"
        },
        {
          "key": "b",
          "text": "△ □ ○"
        },
        {
          "key": "c",
          "text": "□ △ ○"
        },
        {
          "key": "d",
          "text": "○ △ □"
        }
      ],
      "answer": 1,
      "explanation": "每组把上一组的第一个符号移到末尾：△□○ → □○△ → ○△□ → △□○，第四组回到 △ □ ○。这是位置变换规则，不涉及符号本身的含义。",
      "source": "本站自编 · 图形规则识别（位置轮换）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-058",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "观察一组图形中两种形状的数量变化：\n第 1 组：圆形 1 个、方形 4 个\n第 2 组：圆形 2 个、方形 3 个\n第 3 组：圆形 3 个、方形 2 个\n第 4 组应是：",
      "options": [
        {
          "key": "a",
          "text": "圆形 4 个、方形 1 个"
        },
        {
          "key": "b",
          "text": "圆形 4 个、方形 2 个"
        },
        {
          "key": "c",
          "text": "圆形 5 个、方形 0 个"
        },
        {
          "key": "d",
          "text": "圆形 3 个、方形 1 个"
        }
      ],
      "answer": 0,
      "explanation": "两条数量规则同时变化：圆形每组 +1，方形每组 −1。第 4 组为圆形 4 个、方形 1 个（总数恒为 5）。",
      "source": "本站自编 · 非语言抽象关系（双变量数量规则）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-059",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "定义一种图形变换 f：把图形顺时针旋转 90°，同时把黑色变白色、白色变黑色。\n一个图形连续经过两次 f 变换后，与原图相比：",
      "options": [
        {
          "key": "a",
          "text": "完全相同"
        },
        {
          "key": "b",
          "text": "旋转 180°，且颜色恢复原样"
        },
        {
          "key": "c",
          "text": "旋转 180°，且颜色反转"
        },
        {
          "key": "d",
          "text": "仅颜色反转，方向不变"
        }
      ],
      "answer": 1,
      "explanation": "旋转累积：90°×2 = 180°；颜色翻转两次回到原样。因此结果是旋转 180° 且颜色不变。",
      "source": "本站自编 · 抽象规则转换（变换复合）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-060",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "关系归纳：钢笔需要墨水，汽车需要汽油。\n那么台灯需要的是：",
      "options": [
        {
          "key": "a",
          "text": "灯泡"
        },
        {
          "key": "b",
          "text": "开关"
        },
        {
          "key": "c",
          "text": "电"
        },
        {
          "key": "d",
          "text": "书桌"
        }
      ],
      "answer": 2,
      "explanation": "三组同为「工具—其运行时消耗的能源/材料」关系：钢笔消耗墨水，汽车消耗汽油，台灯消耗电。灯泡是部件，开关是控制器，书桌是环境物。",
      "source": "本站自编 · 复杂关系归纳（消耗关系）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-061",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "一杯糖水由 20 克糖和 180 克水配成。\n糖占整杯糖水的比例是：",
      "options": [
        {
          "key": "a",
          "text": "约 11%"
        },
        {
          "key": "b",
          "text": "20%"
        },
        {
          "key": "c",
          "text": "10%"
        },
        {
          "key": "d",
          "text": "约 9%"
        }
      ],
      "answer": 2,
      "explanation": "整杯质量为 20+180=200 克，糖的比例为 20÷200=10%。注意分母是总量而不是水的质量。",
      "source": "本站自编 · 比率与数量关系",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-062",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "一本书约 300 页，每页约 500 字。\n这本书的总字数最接近：",
      "options": [
        {
          "key": "a",
          "text": "1.5 万字"
        },
        {
          "key": "b",
          "text": "150 万字"
        },
        {
          "key": "c",
          "text": "5 万字"
        },
        {
          "key": "d",
          "text": "15 万字"
        }
      ],
      "answer": 3,
      "explanation": "300×500 = 150 000，即约 15 万字。数量估计的关键是数量级正确，而非精确计算。",
      "source": "本站自编 · 数量估计",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-063",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "某班四次测验的平均分依次为 72、78、75、81 分（每次人数相同）。\n四次测验的总体平均分是：",
      "options": [
        {
          "key": "a",
          "text": "76 分"
        },
        {
          "key": "b",
          "text": "76.5 分"
        },
        {
          "key": "c",
          "text": "77 分"
        },
        {
          "key": "d",
          "text": "75.5 分"
        }
      ],
      "answer": 1,
      "explanation": "(72+78+75+81)÷4 = 306÷4 = 76.5 分。人数相同时，总体平均分就是各次平均分的平均数。",
      "source": "本站自编 · 数据表格与平均数",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-064",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n2，3，7，16，32，57，？",
      "options": [
        {
          "key": "a",
          "text": "88"
        },
        {
          "key": "b",
          "text": "82"
        },
        {
          "key": "c",
          "text": "93"
        },
        {
          "key": "d",
          "text": "95"
        }
      ],
      "answer": 2,
      "explanation": "相邻差依次为 1、4、9、16、25，恰为 1²、2²、3²、4²、5²；下一差应为 6²=36，故下一项为 57+36=93。这是二级（差的差）规律。",
      "source": "本站自编 · 多级数列（平方差）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-065",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "甲、乙两数之和为 50，甲比乙的 2 倍多 5。\n乙是多少？",
      "options": [
        {
          "key": "a",
          "text": "20"
        },
        {
          "key": "b",
          "text": "35"
        },
        {
          "key": "c",
          "text": "10"
        },
        {
          "key": "d",
          "text": "15"
        }
      ],
      "answer": 3,
      "explanation": "设乙为 b，则甲为 2b+5：2b+5+b=50，解得 3b=45，b=15。验算：甲=35，35+15=50，且 35=2×15+5，正确。",
      "source": "本站自编 · 数量关系分析（方程建模）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-066",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n5，5，10，30，120，？",
      "options": [
        {
          "key": "a",
          "text": "600"
        },
        {
          "key": "b",
          "text": "480"
        },
        {
          "key": "c",
          "text": "720"
        },
        {
          "key": "d",
          "text": "500"
        }
      ],
      "answer": 0,
      "explanation": "相邻两项的倍数依次为 ×1、×2、×3、×4，下一步 ×5：120×5=600。",
      "source": "本站自编 · 多级数列（倍数递进）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-067",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "下列词语中，与「节俭」意思最接近的是：",
      "options": [
        {
          "key": "a",
          "text": "简陋"
        },
        {
          "key": "b",
          "text": "节约"
        },
        {
          "key": "c",
          "text": "吝啬"
        },
        {
          "key": "d",
          "text": "清贫"
        }
      ],
      "answer": 1,
      "explanation": "「节俭」指在用度上节约、不浪费，与「节约」最接近。「吝啬」带有贬义，指过分爱惜、不肯付出；「简陋」「清贫」描述的是条件与状态。",
      "source": "本站自编 · 语义关系（近义词辨析）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-068",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "「他说这话时有些言不由衷。」其中「言不由衷」最接近的含义是：",
      "options": [
        {
          "key": "a",
          "text": "说话声音太小听不清"
        },
        {
          "key": "b",
          "text": "说的话与内心真实想法不一致"
        },
        {
          "key": "c",
          "text": "说话时结结巴巴"
        },
        {
          "key": "d",
          "text": "说的话没有条理"
        }
      ],
      "answer": 1,
      "explanation": "「言不由衷」指说的话不是出自真心，即言语与内心想法不一致，与说话的音量、流畅度、条理性无关。",
      "source": "本站自编 · 语义推断（成语理解）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-069",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "判断推理的有效性：\n「所有获奖作品都经过了专家评审。这部作品没有经过专家评审。所以，这部作品没有获奖。」\n这段推理：",
      "options": [
        {
          "key": "a",
          "text": "无效，因为结论无法由前提推出"
        },
        {
          "key": "b",
          "text": "有效：由「获奖 → 经过评审」及「未经过评审」，可推出「未获奖」"
        },
        {
          "key": "c",
          "text": "有效，因为两句话听起来都合理"
        },
        {
          "key": "d",
          "text": "无效，因为专家评审不一定公平"
        }
      ],
      "answer": 1,
      "explanation": "前提给出「获奖 → 经过评审」，作品未经过评审，由否定后件可推出未获奖，推理形式有效。推理是否有效只看形式，不看评审是否公平等内容问题。",
      "source": "本站自编 · 论证结构（推理有效性判断）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-070",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "一则广告宣称：「90% 的用户表示满意！」\n要判断这一宣传是否可信，最需要补充的信息是：",
      "options": [
        {
          "key": "a",
          "text": "广告的播出时段"
        },
        {
          "key": "b",
          "text": "代言人的知名度"
        },
        {
          "key": "c",
          "text": "调查的样本量与抽样方式"
        },
        {
          "key": "d",
          "text": "产品的售价"
        }
      ],
      "answer": 2,
      "explanation": "百分比的可信度取决于样本：样本量多大、如何抽取、问题如何提问，都会系统性地影响结果。没有这些信息，90% 只是一个无法评估的数字。",
      "source": "本站自编 · 隐含条件识别（证据完整性）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-071",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "阅读短文，回答问题：\n一项研究发现，每天运动时间较长的学生，考试成绩平均更高。但当研究者把家庭收入这一因素纳入统计后，运动与成绩之间的关联基本消失了。\n基于这段材料，最合理的结论是：",
      "options": [
        {
          "key": "a",
          "text": "运动对学习成绩没有任何影响"
        },
        {
          "key": "b",
          "text": "运动与成绩的表面关联，可能主要由家庭收入这一因素解释"
        },
        {
          "key": "c",
          "text": "家庭收入决定了考试成绩"
        },
        {
          "key": "d",
          "text": "这项研究设计有误，什么都说明不了"
        }
      ],
      "answer": 1,
      "explanation": "控制某变量后关联消失，提示该变量可能是共同原因或混杂因素：收入较高的家庭可能同时提供更多运动条件与学习资源。材料不能证明运动「完全无效」，也不能证明收入「决定」成绩，只能说原关联需要重新解释。",
      "source": "本站自编 · 复杂阅读理解（混杂变量）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-072",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "阅读短文，回答问题：\n睡眠研究者发现：把新学的内容放在睡前复习，次日回忆效果通常优于早晨复习。一种解释是，睡眠期间大脑会重新激活并整理白天形成的记忆，减少新信息的干扰。\n这段材料的主旨是：",
      "options": [
        {
          "key": "a",
          "text": "睡前不应进行任何学习活动"
        },
        {
          "key": "b",
          "text": "睡眠有助于巩固记忆，因此复习时机可能影响记忆效果"
        },
        {
          "key": "c",
          "text": "只要睡得够多，就不需要复习"
        },
        {
          "key": "d",
          "text": "记忆完全由睡眠决定，与复习方式无关"
        }
      ],
      "answer": 1,
      "explanation": "材料先给出观察（睡前复习回忆更好），再给出机制解释（睡眠整理记忆），主旨是睡眠的巩固作用及其对复习时机的启示。材料并未说记忆「完全」由睡眠决定。",
      "source": "本站自编 · 复杂阅读理解（主旨概括）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-073",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "下图为一个蓝色直角三角形与橙色圆点的组合图案（直角在左上角，圆点在右侧中部）。把它左右镜像后，得到的图案是哪个？",
      "options": [
        {
          "key": "a",
          "text": "三角形直角在左上角，圆点在右侧"
        },
        {
          "key": "b",
          "text": "三角形直角在右上角，圆点在左侧"
        },
        {
          "key": "c",
          "text": "三角形直角在左下角，圆点在右侧"
        },
        {
          "key": "d",
          "text": "三角形直角在右下角，圆点在左侧"
        }
      ],
      "answer": 1,
      "explanation": "左右镜像把左、右互换：直角原来在左上角，镜像后变到右上角；圆点原来在右侧中部，镜像后变到左侧中部。镜像不能通过旋转得到，这是它与旋转的本质区别。",
      "source": "本站自编 · 图形镜像（V2.0 参数化 SVG 版，替代原字母 F 纯文字题）",
      "designBasis": "",
      "reviewStatus": "v2_revised",
      "classic": false,
      "svg": {
        "type": "mirror",
        "shape": "triangle-dot",
        "axis": "vertical"
      }
    },
    {
      "code": "COG-074",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "从正上方俯视一个直立的圆柱体，看到的平面图形是：",
      "options": [
        {
          "key": "a",
          "text": "长方形"
        },
        {
          "key": "b",
          "text": "圆形"
        },
        {
          "key": "c",
          "text": "椭圆形"
        },
        {
          "key": "d",
          "text": "三角形"
        }
      ],
      "answer": 1,
      "explanation": "圆柱体的顶面是圆，俯视图即为圆。从正前方看才是长方形。不同观察角度对应不同的平面投影。",
      "source": "本站自编 · 不同角度观察（俯视图）",
      "designBasis": "",
      "reviewStatus": "v2_revised",
      "classic": false,
      "svg": {
        "type": "solidView",
        "solid": "cylinder"
      }
    },
    {
      "code": "COG-075",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "如下图所示，一个长方体，长大于宽、宽大于高。把它绕最长边所在的直线旋转一周，扫过的空间形状最接近：",
      "options": [
        {
          "key": "a",
          "text": "长方体"
        },
        {
          "key": "b",
          "text": "球体"
        },
        {
          "key": "c",
          "text": "圆柱体"
        },
        {
          "key": "d",
          "text": "圆锥体"
        }
      ],
      "answer": 2,
      "explanation": "长方体绕其最长边旋转一周，扫过的空间是严格的圆柱体：垂直于最长边的截面是一个宽×高的矩形，绕其一边旋转后，以该边长为圆柱的高、截面对角线长度为底面半径，得到的正是圆柱体，不是近似。",
      "source": "本站自编 · 三维空间旋转",
      "designBasis": "",
      "reviewStatus": "v2_revised",
      "classic": false,
      "svg": {
        "type": "cuboidRotate",
        "axis": "longest-edge"
      }
    },
    {
      "code": "COG-076",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "把两个相同的小正方体面对面拼成一个长方体。\n拼成后的长方体表面积，比两个正方体表面积之和减少了几个小正方形的面？",
      "options": [
        {
          "key": "a",
          "text": "1 个"
        },
        {
          "key": "b",
          "text": "2 个"
        },
        {
          "key": "c",
          "text": "4 个"
        },
        {
          "key": "d",
          "text": "没有减少"
        }
      ],
      "answer": 1,
      "explanation": "拼合时两个接触面都被「藏」到内部，不再计入表面积：一共减少 2 个小正方形的面。",
      "source": "本站自编 · 空间组合（表面积变化）",
      "designBasis": "",
      "reviewStatus": "v2_revised",
      "classic": false,
      "svg": {
        "type": "cubePair",
        "count": 2,
        "joined": "face"
      }
    },
    {
      "code": "COG-077",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "如下图所示，正方体展开图呈十字形：中心格标 3，上方格标 1，下方格标 5，左方格标 2，右方格标 4，右方格的右侧再连一格标 6。\n折叠成正方体后，与标 3 的面相对的是哪个面？",
      "options": [
        {
          "key": "a",
          "text": "标 6 的面"
        },
        {
          "key": "b",
          "text": "标 1 的面"
        },
        {
          "key": "c",
          "text": "标 5 的面"
        },
        {
          "key": "d",
          "text": "标 4 的面"
        }
      ],
      "answer": 0,
      "explanation": "折叠时，右方格（4）竖起为侧面，其外侧再连的格（6）会翻折到与中心格（3）相对的位置，正如 V1.1 展开题的规律：隔着一格的两个面互为相对面。",
      "source": "本站自编 · 立体图形展开（相对面）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false,
      "svg": {
        "type": "cubeNet",
        "layout": "cross-numbered",
        "labels": {
          "center": "3",
          "up": "1",
          "down": "5",
          "left": "2",
          "right": "4",
          "farRight": "6"
        }
      }
    },
    {
      "code": "COG-078",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "如下图所示，把一个平面图案先做左右镜像，再顺时针旋转 90°。\n这一组合变换等价于：",
      "options": [
        {
          "key": "a",
          "text": "旋转 180°"
        },
        {
          "key": "b",
          "text": "上下翻转"
        },
        {
          "key": "c",
          "text": "沿从左上到右下的对角线翻转"
        },
        {
          "key": "d",
          "text": "沿从左下到右上的对角线翻转"
        }
      ],
      "answer": 2,
      "explanation": "用坐标验证：左右镜像 (x,y)→(−x,y)，再顺时针旋转 90° 得 (x,y)→(y,x)，这正是沿主对角线（左上—右下方向）的翻转。镜像与旋转的复合不再是旋转，而是另一种反射。",
      "source": "本站自编 · 图形镜像与旋转复合",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false,
      "svg": {
        "type": "mirrorRotate",
        "shape": "pattern",
        "mirror": "vertical",
        "rotate": 90
      }
    },
    {
      "code": "COG-079",
      "dimension": "memory",
      "subDimension": "短时保持",
      "difficulty": "basic",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上依次出现了四种颜色，其中第四个（最后一个）是：",
      "options": [
        {
          "key": "a",
          "text": "绿"
        },
        {
          "key": "b",
          "text": "蓝"
        },
        {
          "key": "c",
          "text": "黄"
        },
        {
          "key": "d",
          "text": "红"
        }
      ],
      "answer": 2,
      "explanation": "顺序为红（1）、蓝（2）、绿（3）、黄（4），最后一个是「黄」。只要求原样提取，属于短时保持任务。",
      "source": "本站自编 · 序列位置记忆（短时保持任务）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false,
      "stimulus": "红 蓝 绿 黄",
      "stimulusClass": "words",
      "kind": "短时保持（序列位置）"
    },
    {
      "code": "COG-080",
      "dimension": "memory",
      "subDimension": "短时保持",
      "difficulty": "basic",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上出现的三个数字中，第一个是：",
      "options": [
        {
          "key": "a",
          "text": "2"
        },
        {
          "key": "b",
          "text": "8"
        },
        {
          "key": "c",
          "text": "5"
        },
        {
          "key": "d",
          "text": "3"
        }
      ],
      "answer": 2,
      "explanation": "呈现的序列为 5-2-8，第一个是 5。短时保持任务只要求记住并原样提取，不涉及加工操作。",
      "source": "本站自编 · 序列再认（短时保持任务）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false,
      "stimulus": "5 2 8",
      "stimulusClass": null,
      "kind": "短时保持（序列位置）"
    },
    {
      "code": "COG-081",
      "dimension": "memory",
      "subDimension": "工作记忆操作（倒序）",
      "difficulty": "medium",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上出现了四个字母，把它们倒序排列是：",
      "options": [
        {
          "key": "a",
          "text": "H A F B"
        },
        {
          "key": "b",
          "text": "H F A B"
        },
        {
          "key": "c",
          "text": "A H F B"
        },
        {
          "key": "d",
          "text": "B F A H"
        }
      ],
      "answer": 0,
      "explanation": "原序列 B-F-A-H，倒序为 H-A-F-B。保持的同时倒序，属于工作记忆操作任务。",
      "source": "本站自编 · 字母倒序（工作记忆操作任务）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false,
      "stimulus": "B F A H",
      "stimulusClass": null,
      "kind": "工作记忆（保持+倒序操作）"
    },
    {
      "code": "COG-082",
      "dimension": "memory",
      "subDimension": "工作记忆操作（重组）",
      "difficulty": "medium",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上出现了三个数字，把它们从小到大排列是：",
      "options": [
        {
          "key": "a",
          "text": "9，4，7"
        },
        {
          "key": "b",
          "text": "4，7，9"
        },
        {
          "key": "c",
          "text": "7，4，9"
        },
        {
          "key": "d",
          "text": "4，9，7"
        }
      ],
      "answer": 1,
      "explanation": "三个数字为 9、4、7，从小到大为 4、7、9。保持信息并按规则重新排序，属于信息重组类工作记忆任务。",
      "source": "本站自编 · 数字重组（工作记忆操作任务）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false,
      "stimulus": "9 4 7",
      "stimulusClass": null,
      "kind": "工作记忆（保持+重组）"
    },
    {
      "code": "COG-083",
      "dimension": "memory",
      "subDimension": "工作记忆操作（加工）",
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "请在心里完成（不要写下来）：\n记住三个数：4、7、5。把每个数都乘以 3，再把三个结果相加。\n得到的结果是：",
      "options": [
        {
          "key": "a",
          "text": "36"
        },
        {
          "key": "b",
          "text": "45"
        },
        {
          "key": "c",
          "text": "16"
        },
        {
          "key": "d",
          "text": "48"
        }
      ],
      "answer": 3,
      "explanation": "4×3=12，7×3=21，5×3=15，合计 12+21+15=48。也可以先求和 4+7+5=16 再乘以 3。多步加工叠加保持，是负荷较高的工作记忆任务。",
      "source": "本站自编 · 多步骤心理加工（工作记忆）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-084",
      "dimension": "memory",
      "subDimension": "工作记忆操作（倒序）",
      "difficulty": "hard",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上出现的数字序列，倒序排列是：",
      "options": [
        {
          "key": "a",
          "text": "9 4 6 2 8"
        },
        {
          "key": "b",
          "text": "9 6 4 2 8"
        },
        {
          "key": "c",
          "text": "8 2 6 4 9"
        },
        {
          "key": "d",
          "text": "9 4 2 6 8"
        }
      ],
      "answer": 0,
      "explanation": "原序列 8-2-6-4-9，倒序为 9-4-6-2-8。五位倒序对工作记忆容量的要求明显高于三位。",
      "source": "本站自编 · 数字倒序（5 位，工作记忆操作任务）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false,
      "stimulus": "8 2 6 4 9",
      "stimulusClass": null,
      "kind": "工作记忆（保持+倒序操作）"
    },
    {
      "code": "COG-085",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n1，10，2，20，3，30，？",
      "options": [
        {
          "key": "a",
          "text": "40"
        },
        {
          "key": "b",
          "text": "4"
        },
        {
          "key": "c",
          "text": "5"
        },
        {
          "key": "d",
          "text": "35"
        }
      ],
      "answer": 1,
      "explanation": "两列交错：奇数位为 1、2、3（递增），偶数位为 10、20、30。问号处是奇数位，应为 4。",
      "source": "本站自编 · 交错规律",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-086",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "如下图所示，一根指针依次指向钟面上的：12 点、2 点、4 点、6 点。\n按此规律，下一个指向：",
      "options": [
        {
          "key": "a",
          "text": "7 点"
        },
        {
          "key": "b",
          "text": "9 点"
        },
        {
          "key": "c",
          "text": "8 点"
        },
        {
          "key": "d",
          "text": "10 点"
        }
      ],
      "answer": 2,
      "explanation": "每次顺时针前进 2 个小时刻度：12→2→4→6→8，下一个是 8 点。这是位置按固定步长转换的规律。",
      "source": "本站自编 · 图形位置转换",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false,
      "svg": {
        "type": "clock",
        "positions": [
          12,
          2,
          4,
          6
        ],
        "next": "?"
      }
    },
    {
      "code": "COG-087",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "如下图所示，九宫格中每一行三个数之和都相等：\n第一行：8，1，6\n第二行：3，5，7\n第三行：4，9，？\n问号处应是：",
      "options": [
        {
          "key": "a",
          "text": "2"
        },
        {
          "key": "b",
          "text": "3"
        },
        {
          "key": "c",
          "text": "5"
        },
        {
          "key": "d",
          "text": "9"
        }
      ],
      "answer": 0,
      "explanation": "第一行和为 15，第二行和为 15，因此第三行也应为 15：4+9+?=15，得 ?=2（这是经典的三阶幻方）。",
      "source": "本站自编 · 3×3 矩阵规律（行和相等）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false,
      "svg": {
        "type": "grid3x3",
        "cells": [
          [
            8,
            1,
            6
          ],
          [
            3,
            5,
            7
          ],
          [
            4,
            9,
            "?"
          ]
        ]
      }
    },
    {
      "code": "COG-088",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n2，6，12，20，30，？",
      "options": [
        {
          "key": "a",
          "text": "36"
        },
        {
          "key": "b",
          "text": "40"
        },
        {
          "key": "c",
          "text": "42"
        },
        {
          "key": "d",
          "text": "44"
        }
      ],
      "answer": 2,
      "explanation": "相邻差依次为 4、6、8、10（每次 +2），下一差为 12，故下一项为 30+12=42。也可看作 n(n+1) 型：1×2、2×3、3×4……",
      "source": "本站自编 · 多重规律（差数列递进）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-089",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n1，3，4，7，11，18，？",
      "options": [
        {
          "key": "a",
          "text": "25"
        },
        {
          "key": "b",
          "text": "27"
        },
        {
          "key": "c",
          "text": "29"
        },
        {
          "key": "d",
          "text": "32"
        }
      ],
      "answer": 2,
      "explanation": "从第三项起，每项等于前两项之和：4=1+3，7=3+4，11=4+7，18=7+11，下一项为 11+18=29。与斐波那契型不同的是起始项不同，需要先识别递推结构。",
      "source": "本站自编 · 复杂序列（递推）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-090",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "如下图所示，方格中的箭头方向依次为：上、右、下、左、上、右、？\n问号处箭头应指向：",
      "options": [
        {
          "key": "a",
          "text": "上"
        },
        {
          "key": "b",
          "text": "右"
        },
        {
          "key": "c",
          "text": "左"
        },
        {
          "key": "d",
          "text": "下"
        }
      ],
      "answer": 3,
      "explanation": "箭头每次顺时针旋转 90°：上→右→下→左→上→右，下一位应为「下」。这是图形位置（朝向）按固定规则转换的规律。",
      "source": "本站自编 · 图形位置转换（朝向旋转）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false,
      "svg": {
        "type": "arrows",
        "dirs": [
          "up",
          "right",
          "down",
          "left",
          "up",
          "right",
          "?"
        ]
      }
    },
    {
      "code": "COG-091",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "36 个苹果，先平均分给 4 个小组，每个小组再把苹果平均分给 3 名组员。\n每名组员分到几个苹果？",
      "options": [
        {
          "key": "a",
          "text": "3 个"
        },
        {
          "key": "b",
          "text": "4 个"
        },
        {
          "key": "c",
          "text": "9 个"
        },
        {
          "key": "d",
          "text": "12 个"
        }
      ],
      "answer": 0,
      "explanation": "36÷4=9 个/组，再 9÷3=3 个/人。分步处理是多步骤问题的基本策略。",
      "source": "本站自编 · 资源分配（多步骤）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-092",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "小明读书，从第 5 页读到第 28 页（首尾两页都读了）。\n他一共读了多少页？",
      "options": [
        {
          "key": "a",
          "text": "23 页"
        },
        {
          "key": "b",
          "text": "24 页"
        },
        {
          "key": "c",
          "text": "28 页"
        },
        {
          "key": "d",
          "text": "33 页"
        }
      ],
      "answer": 1,
      "explanation": "包含首尾的计数为 28−5+1=24 页。漏加 1 是这类「两端计数」问题最常见的错误。",
      "source": "本站自编 · 多约束计数（含两端）",
      "designBasis": "V2.0 难度配平：本题仅为首尾都计数的减法（28-5+1），属基础难度。",
      "reviewStatus": "v2_revised",
      "classic": false
    },
    {
      "code": "COG-093",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "完成一项作品需要三道工序：A 需要 2 天；B 必须在 A 完成之后进行，需要 3 天；C 可以与 A 同时开始，需要 4 天。\n全部完成最少需要几天？",
      "options": [
        {
          "key": "a",
          "text": "9 天"
        },
        {
          "key": "b",
          "text": "6 天"
        },
        {
          "key": "c",
          "text": "5 天"
        },
        {
          "key": "d",
          "text": "4 天"
        }
      ],
      "answer": 2,
      "explanation": "关键路径是 A→B：2+3=5 天；C 与 A 并行，4 天内即可完成，不拖长总工期。因此最少 5 天。规划类问题要区分先后约束与可并行部分。",
      "source": "本站自编 · 多步骤规划（关键路径）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-094",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "甲班有 45 人，乙班比甲班少 5 人。合唱队从每班选出本班人数的五分之一。\n两个班一共选出多少人？",
      "options": [
        {
          "key": "a",
          "text": "17 人"
        },
        {
          "key": "b",
          "text": "18 人"
        },
        {
          "key": "c",
          "text": "9 人"
        },
        {
          "key": "d",
          "text": "20 人"
        }
      ],
      "answer": 0,
      "explanation": "甲班选出 45×1/5=9 人；乙班有 40 人，选出 40×1/5=8 人；合计 17 人。需要先整合「乙班人数」这一中间信息。",
      "source": "本站自编 · 信息整合（多步计算）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-095",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "四名选手 A、B、C、D 赛跑，名次无并列。已知：\n① D 是最后一名；② B 在 C 前面；③ C 紧跟在 A 后面（名次相邻）；④ A 不是第一名。\n第一名是谁？",
      "options": [
        {
          "key": "a",
          "text": "A"
        },
        {
          "key": "b",
          "text": "B"
        },
        {
          "key": "c",
          "text": "C"
        },
        {
          "key": "d",
          "text": "D"
        }
      ],
      "answer": 1,
      "explanation": "D 为第 4 名。C 紧跟 A 之后且 A 不是第一名，则 (A,C) 只能占 (2,3) 名；剩下的第 1 名只能是 B，且 B 在 C 前面也成立。故第一名是 B。这是纯逻辑约束求解，不涉及计算。",
      "source": "本站自编 · 多约束条件求解（非数学类）",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-096",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "你有 120 元预算。笔记本每本 15 元，笔每支 6 元。\n你先买了 4 本笔记本，剩下的钱最多能买几支笔？",
      "options": [
        {
          "key": "a",
          "text": "8 支"
        },
        {
          "key": "b",
          "text": "10 支"
        },
        {
          "key": "c",
          "text": "12 支"
        },
        {
          "key": "d",
          "text": "20 支"
        }
      ],
      "answer": 1,
      "explanation": "4 本笔记本花 60 元，剩余 60 元；60÷6=10 支。资源分配问题先扣除固定支出，再处理可变部分。",
      "source": "本站自编 · 资源分配情境",
      "designBasis": "",
      "reviewStatus": "reviewed",
      "classic": false
    },
    {
      "code": "COG-097",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "已知：如果小明参加了运动会，他就一定穿了运动鞋。\n小明参加了运动会。下列哪项一定正确？",
      "options": [
        {
          "key": "a",
          "text": "小明穿了运动鞋"
        },
        {
          "key": "b",
          "text": "小明没有穿运动鞋"
        },
        {
          "key": "c",
          "text": "小明不喜欢参加运动会"
        },
        {
          "key": "d",
          "text": "无法得出任何结论"
        }
      ],
      "answer": 0,
      "explanation": "原命题为「参加运动会 → 穿运动鞋」；小明参加了运动会，肯定前件，可推出他穿了运动鞋。注意不能反过来推理：看到穿运动鞋的人，不能断定他参加了运动会（肯定后件是无效推理）。",
      "source": "本站自编 · 条件推理（肯定前件）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-098",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "已知：① 所有参加夏令营的学生都提交了申请表；② 有些提交了申请表的学生来自外地。\n下列哪项一定正确？",
      "options": [
        {
          "key": "a",
          "text": "所有来自外地的学生都参加了夏令营"
        },
        {
          "key": "b",
          "text": "有些参加夏令营的学生来自外地"
        },
        {
          "key": "c",
          "text": "有些来自外地的学生提交了申请表"
        },
        {
          "key": "d",
          "text": "以上都不一定正确"
        }
      ],
      "answer": 2,
      "explanation": "②「有些提交了申请表的学生来自外地」换位后即为「有些来自外地的学生提交了申请表」，两者等值。但来自外地的提交者未必参加了夏令营（前提①只说夏令营学生都交了表，没说交表者都参加了夏令营），所以第二项不成立；第一项把「有些」扩大为「所有」，也不成立。",
      "source": "本站自编 · 逻辑关系（存在命题换位）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-099",
      "dimension": "logic",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "甲、乙、丙、丁四人中恰有两人说真话。\n甲说：「乙和丙中至少有一人说真话。」\n乙说：「丙说的是假话。」\n丙说：「丁说的是真话。」\n丁说：「甲说的是假话。」\n哪两人说的是真话？",
      "options": [
        {
          "key": "a",
          "text": "甲和丙"
        },
        {
          "key": "b",
          "text": "甲和乙"
        },
        {
          "key": "c",
          "text": "乙和丁"
        },
        {
          "key": "d",
          "text": "丙和丁"
        }
      ],
      "answer": 1,
      "explanation": "逐一假设：若甲说真话，则丁「甲说假话」为假；丙「丁说真话」也为假；乙「丙说假话」为真——恰好甲、乙两人说真话，符合条件。若甲说假话，则丁为真、丙为真，但此时乙、丙中丙为真，甲的话「乙和丙中至少一人真」就成了真话，与假设矛盾。故说真话的是甲和乙。",
      "source": "本站自编 · 多人真假话推理",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-100",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "类比推理：\n「鸟」与「飞翔」的关系，与「鱼」和下列哪项的关系最接近？",
      "options": [
        {
          "key": "a",
          "text": "潜水"
        },
        {
          "key": "b",
          "text": "捕食"
        },
        {
          "key": "c",
          "text": "歌唱"
        },
        {
          "key": "d",
          "text": "游泳"
        }
      ],
      "answer": 3,
      "explanation": "鸟以飞翔为其典型运动方式，鱼以游泳为其典型运动方式，同为「动物—典型运动方式」关系。「潜水」是人或潜水器的活动，「捕食」是进食行为，「歌唱」不是鱼的典型运动方式。",
      "source": "本站自编 · 概念类比（行为方式）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-101",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "类比推理：\n「鸡」与「蛋」的关系，与「牛」和下列哪项的关系最接近？",
      "options": [
        {
          "key": "a",
          "text": "草"
        },
        {
          "key": "b",
          "text": "牛角"
        },
        {
          "key": "c",
          "text": "牧场"
        },
        {
          "key": "d",
          "text": "牛奶"
        }
      ],
      "answer": 3,
      "explanation": "蛋是鸡的产物，牛奶是牛的产物，同为「生产者—产品」关系。草是牛的食物，牛角是牛的身体部位，牧场是牛生活的场所。",
      "source": "本站自编 · 概念类比（生产者—产品）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-102",
      "dimension": "abstract",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "类比推理：\n「小说」与「作家」的关系，与「交响乐」和下列哪项的关系最接近？",
      "options": [
        {
          "key": "a",
          "text": "指挥家"
        },
        {
          "key": "b",
          "text": "作曲家"
        },
        {
          "key": "c",
          "text": "乐器"
        },
        {
          "key": "d",
          "text": "音乐厅"
        }
      ],
      "answer": 1,
      "explanation": "小说由作家创作，交响乐由作曲家创作，同为「作品—创作者」关系。指挥家负责指挥演奏，是作品的演绎者而非创作者；乐器是演奏工具，音乐厅是演出场所。关键在于区分「创作者」与「表演者」。",
      "source": "本站自编 · 概念类比（作品—创作者）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-103",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n4，8，12，16，20，？",
      "options": [
        {
          "key": "a",
          "text": "22"
        },
        {
          "key": "b",
          "text": "24"
        },
        {
          "key": "c",
          "text": "26"
        },
        {
          "key": "d",
          "text": "28"
        }
      ],
      "answer": 1,
      "explanation": "每一项比前一项多 4（等差数列），下一项为 20+4=24。",
      "source": "本站自编 · 数列规律（等差数列）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-104",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的数字：\n1，3，7，13，21，？",
      "options": [
        {
          "key": "a",
          "text": "27"
        },
        {
          "key": "b",
          "text": "29"
        },
        {
          "key": "c",
          "text": "33"
        },
        {
          "key": "d",
          "text": "31"
        }
      ],
      "answer": 3,
      "explanation": "相邻差依次为 2、4、6、8，每次增加 2，下一差为 10，故下一项为 21+10=31。直接看原数列不易发现规律，需要先算出差数列。",
      "source": "本站自编 · 数列规律（二级差数列）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-105",
      "dimension": "number",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "甲、乙两人同时从 A、B 两地相向而行，甲每小时走 5 千米，乙每小时走 4 千米。\n3 小时后两人相遇并继续前行，又过了 1 小时，两人相距多少千米？",
      "options": [
        {
          "key": "a",
          "text": "9 千米"
        },
        {
          "key": "b",
          "text": "18 千米"
        },
        {
          "key": "c",
          "text": "27 千米"
        },
        {
          "key": "d",
          "text": "36 千米"
        }
      ],
      "answer": 0,
      "explanation": "两人 3 小时相遇，说明 A、B 两地相距 (5+4)×3=27 千米；相遇后两人继续沿原方向前行，又 1 小时后分别走了 5 千米和 4 千米，相距 5+4=9 千米。易错点是把「相遇时的距离 27 千米」或「27+9」当作答案：相遇后两人是背向而行，距离应从 0 开始重新计算。",
      "source": "本站自编 · 行程问题（相遇后距离）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-106",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "成语「画蛇添足」最接近的含义是：",
      "options": [
        {
          "key": "a",
          "text": "做事恰到好处"
        },
        {
          "key": "b",
          "text": "画画技术高超"
        },
        {
          "key": "c",
          "text": "遇到困难不退缩"
        },
        {
          "key": "d",
          "text": "多此一举，反而把事情弄糟"
        }
      ],
      "answer": 3,
      "explanation": "「画蛇添足」比喻做了多余的事，反而弄巧成拙。它强调的是「多余的举动起了反作用」，与画画技术或是否退缩无关。",
      "source": "本站自编 · 语义关系（成语理解）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-107",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "阅读短文，回答问题：\n二战期间，研究人员统计了返航轰炸机上的弹孔分布，发现机翼和机身中部弹孔密集，而驾驶舱和发动机部位弹孔很少。有人据此建议在弹孔密集的部位加装装甲。\n下列哪项最能指出这一建议的问题？",
      "options": [
        {
          "key": "a",
          "text": "弹孔多的部位最需要加固"
        },
        {
          "key": "b",
          "text": "弹孔少的部位最坚固，不需要加装装甲"
        },
        {
          "key": "c",
          "text": "应减少飞机装甲重量以提高速度"
        },
        {
          "key": "d",
          "text": "弹孔少的部位一旦被击中飞机就无法返航，说明那里最脆弱、最需要加固"
        }
      ],
      "answer": 3,
      "explanation": "统计样本只是「返航的飞机」——被击中驾驶舱或发动机的飞机大多已经坠毁，无法进入样本。弹孔少恰恰说明这些部位一旦中弹就致命，是最需要加固的地方。只看幸存样本会得出与事实相反的结论，这就是「幸存者偏差」。",
      "source": "本站自编 · 阅读理解（幸存者偏差）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-108",
      "dimension": "verbal",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "阅读短文，回答问题：\n调查发现，成功的企业家大多有早起的习惯。有人据此得出结论：「想要成功，就必须早起。」\n这段推理最主要的问题是：",
      "options": [
        {
          "key": "a",
          "text": "把「大多成功者早起」当成了「早起是成功的必要条件」，相关关系不等于因果或必要条件"
        },
        {
          "key": "b",
          "text": "调查的样本量太小"
        },
        {
          "key": "c",
          "text": "没有给出「成功」的明确定义"
        },
        {
          "key": "d",
          "text": "调查问卷的设计可能存在问题"
        }
      ],
      "answer": 0,
      "explanation": "「大多成功者早起」最多说明早起与成功之间存在相关，且「大多」不等于「全部」——即使所有成功者都早起，也只能说明早起可能是必要条件之一，不能排除其他因素（如自律、资源、机遇）的共同作用，更不能仅凭相关就断言因果。选项 b、c、d 都没有触及这一核心逻辑问题：即使样本再大、定义再清晰，相关关系本身也推不出「必须」。",
      "source": "本站自编 · 论证结构（相关与必要条件）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-109",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "如下图所示，图中左端为原图（蓝色三角形 + 橙色圆点）。\n将原图绕中心顺时针旋转 180° 后，得到的图形是哪个？",
      "options": [
        {
          "key": "a",
          "text": "图 A"
        },
        {
          "key": "b",
          "text": "图 B"
        },
        {
          "key": "c",
          "text": "图 C"
        },
        {
          "key": "d",
          "text": "图 D"
        }
      ],
      "answer": 1,
      "explanation": "顺时针旋转 180°，相当于把图形上下、左右同时翻转：原在左上的三角形转到右下，圆点由右侧中部转到左侧中部，即图 B。图 A 是旋转 90° 的结果，图 C 是左右镜像，图 D 是旋转 270° 的结果。",
      "source": "本站自编 · 图形旋转（SVG 图形题）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false,
      "svg": {
        "type": "rotate",
        "shape": "triangle-dot",
        "angle": 180,
        "direction": "cw"
      }
    },
    {
      "code": "COG-110",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "如下图所示，图中为一个蓝色直角三角形与橙色圆点的组合图案（直角在左上角，圆点在右侧中部）。把它上下镜像后，得到的图案是哪个？",
      "options": [
        {
          "key": "a",
          "text": "三角形直角在左上角，圆点在右侧"
        },
        {
          "key": "b",
          "text": "三角形直角在右上角，圆点在左侧"
        },
        {
          "key": "c",
          "text": "三角形直角在左下角，圆点在右侧"
        },
        {
          "key": "d",
          "text": "三角形直角在右下角，圆点在左侧"
        }
      ],
      "answer": 2,
      "explanation": "上下镜像把上、下互换，左、右不变：直角原来在左上角，镜像后变到左下角；圆点在右侧中部，上下位置不变，仍在右侧。注意它与左右镜像不同：左右镜像会把圆点换到左侧。",
      "source": "本站自编 · 图形镜像（上下镜像）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false,
      "svg": {
        "type": "mirror",
        "shape": "triangle-dot",
        "axis": "horizontal"
      }
    },
    {
      "code": "COG-111",
      "dimension": "spatial",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "一个正方体，前面是红色，后面是蓝色，上面是白色，下面是黑色，左面是绿色，右面是黄色。\n把它向前翻滚一次（向前面方向倒下），此时上面是什么颜色？",
      "options": [
        {
          "key": "a",
          "text": "蓝色"
        },
        {
          "key": "b",
          "text": "红色"
        },
        {
          "key": "c",
          "text": "白色"
        },
        {
          "key": "d",
          "text": "黑色"
        }
      ],
      "answer": 0,
      "explanation": "向前翻滚时，上面翻到前面，前面翻到底面，下面翻到后面，后面翻到上面。因此新的上面是原来的后面，即蓝色。容易错选红色（把「前面」当成翻上来的一面）或白色（以为上面不变）。",
      "source": "本站自编 · 立体图形翻滚（相对面追踪）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-112",
      "dimension": "memory",
      "subDimension": "短时保持",
      "difficulty": "basic",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上依次出现了四个词，其中第二个词是：",
      "options": [
        {
          "key": "a",
          "text": "花"
        },
        {
          "key": "b",
          "text": "鸟"
        },
        {
          "key": "c",
          "text": "虫"
        },
        {
          "key": "d",
          "text": "鱼"
        }
      ],
      "answer": 1,
      "explanation": "出现的顺序为：花（第 1）、鸟（第 2）、虫（第 3）、鱼（第 4），第二个是「鸟」。这类只要求原样保持与提取的任务属于短时记忆；它与需要同时加工信息的工作记忆并不完全等同。",
      "source": "本站自编 · 序列位置记忆（短时保持任务）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false,
      "stimulus": "花 鸟 虫 鱼",
      "stimulusClass": "words",
      "kind": "短时保持（序列位置）"
    },
    {
      "code": "COG-113",
      "dimension": "memory",
      "subDimension": "工作记忆操作（倒序）",
      "difficulty": "medium",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上出现的数字序列，倒序排列是：",
      "options": [
        {
          "key": "a",
          "text": "19572"
        },
        {
          "key": "b",
          "text": "19752"
        },
        {
          "key": "c",
          "text": "15972"
        },
        {
          "key": "d",
          "text": "27591"
        }
      ],
      "answer": 0,
      "explanation": "原序列为 2-7-5-9-1，倒序即从最后一个数字读起：1-9-5-7-2。这类任务要求在保持信息的同时进行倒序操作，属于工作记忆任务，而非单纯的短时复现。",
      "source": "本站自编 · 数字倒序（5 位，工作记忆操作任务）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false,
      "stimulus": "2 7 5 9 1",
      "stimulusClass": null,
      "kind": "工作记忆（保持+倒序操作）"
    },
    {
      "code": "COG-114",
      "dimension": "memory",
      "subDimension": "工作记忆操作（重组）",
      "difficulty": "hard",
      "responseType": "memory_choice",
      "stem": "刚才屏幕上出现了四个数字，把它们从大到小排列是：",
      "options": [
        {
          "key": "a",
          "text": "2，4，6，8"
        },
        {
          "key": "b",
          "text": "8，4，6，2"
        },
        {
          "key": "c",
          "text": "8，6，4，2"
        },
        {
          "key": "d",
          "text": "6，8，4，2"
        }
      ],
      "answer": 2,
      "explanation": "四个数字为 6、2、8、4，从大到小排列为 8、6、4、2。保持信息并按规则重新排序，属于信息重组类工作记忆任务；干扰项「2，4，6，8」是反向（从小到大）的排列结果。",
      "source": "本站自编 · 数字重组（工作记忆操作任务）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false,
      "stimulus": "6 2 8 4",
      "stimulusClass": null,
      "kind": "工作记忆（保持+重组）"
    },
    {
      "code": "COG-115",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的图形：\n● ○ ● ○ ● ○ ● ○ ？",
      "options": [
        {
          "key": "a",
          "text": "●"
        },
        {
          "key": "b",
          "text": "▲"
        },
        {
          "key": "c",
          "text": "□"
        },
        {
          "key": "d",
          "text": "○"
        }
      ],
      "answer": 3,
      "explanation": "黑色实心圆与空心圆交替出现：●、○、●、○……问号处应为 ○。",
      "source": "本站自编 · 序列关系（交替规律）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-116",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "如下图所示，找规律，选出问号处的图形：\n△ ○ △ △ ○ △ △ △ ？",
      "options": [
        {
          "key": "a",
          "text": "○"
        },
        {
          "key": "b",
          "text": "△"
        },
        {
          "key": "c",
          "text": "□"
        },
        {
          "key": "d",
          "text": "◇"
        }
      ],
      "answer": 0,
      "explanation": "圆圈把序列分成三组，三角形个数依次为 1、2、3 个：△ ○ △△ ○ △△△，问号处是下一组前的分隔圆圈，应为 ○。只看「交替出现」会误选三角形，需要数出每组的数量递增。",
      "source": "本站自编 · 序列关系（数量递增）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false,
      "svg": {
        "type": "sequence",
        "items": [
          "triangle",
          "circle",
          "triangle",
          "triangle",
          "circle",
          "triangle",
          "triangle",
          "triangle",
          "?"
        ]
      }
    },
    {
      "code": "COG-117",
      "dimension": "pattern",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "找规律，选出问号处的一项：\nA1，B2，D4，H8，？",
      "options": [
        {
          "key": "a",
          "text": "Q16"
        },
        {
          "key": "b",
          "text": "P16"
        },
        {
          "key": "c",
          "text": "P32"
        },
        {
          "key": "d",
          "text": "O16"
        }
      ],
      "answer": 1,
      "explanation": "两条规律同时成立：字母在字母表中的序号依次为 1、2、4、8（每次翻倍），下一个是第 16 个字母 P；数字同样每次翻倍，1、2、4、8，下一个是 16。故问号处为 P16。只看字母或只看数字都无法唯一确定答案。",
      "source": "本站自编 · 多重规律（字母与数字双规则）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-118",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "basic",
      "responseType": "single_choice",
      "stem": "一辆汽车 3 小时行驶了 180 千米。\n这辆汽车平均每小时行驶多少千米？",
      "options": [
        {
          "key": "a",
          "text": "50 千米/时"
        },
        {
          "key": "b",
          "text": "70 千米/时"
        },
        {
          "key": "c",
          "text": "60 千米/时"
        },
        {
          "key": "d",
          "text": "90 千米/时"
        }
      ],
      "answer": 2,
      "explanation": "平均速度 = 总路程 ÷ 总时间 = 180÷3=60 千米/时。",
      "source": "本站自编 · 速度计算",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-119",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "medium",
      "responseType": "single_choice",
      "stem": "一本书一共 240 页，小明第一天看了全书的 1/4，第二天看了 60 页。\n还剩多少页没有看？",
      "options": [
        {
          "key": "a",
          "text": "150 页"
        },
        {
          "key": "b",
          "text": "120 页"
        },
        {
          "key": "c",
          "text": "180 页"
        },
        {
          "key": "d",
          "text": "60 页"
        }
      ],
      "answer": 1,
      "explanation": "第一天看了 240×1/4=60 页；两天共看了 60+60=120 页，还剩 240−120=120 页。需要先把「全书的 1/4」换算成具体页数，再分步相减。",
      "source": "本站自编 · 阅读计划（多步计算）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    },
    {
      "code": "COG-120",
      "dimension": "solve",
      "subDimension": null,
      "difficulty": "hard",
      "responseType": "single_choice",
      "stem": "一个水池，单开进水管 6 小时可以注满，单开出水管 8 小时可以放空。\n如果同时打开进水管和出水管，几小时可以注满水池？",
      "options": [
        {
          "key": "a",
          "text": "12 小时"
        },
        {
          "key": "b",
          "text": "14 小时"
        },
        {
          "key": "c",
          "text": "48 小时"
        },
        {
          "key": "d",
          "text": "24 小时"
        }
      ],
      "answer": 3,
      "explanation": "进水管每小时注满 1/6，出水管每小时放掉 1/8，同时打开每小时净增 1/6−1/8=1/24，需要 1÷1/24=24 小时。易错点是把两个时间直接相加（14 小时）或把速率相加：出水是在「抵消」进水，不是帮忙。",
      "source": "本站自编 · 工程问题（进出水）",
      "designBasis": "",
      "reviewStatus": "v2_added",
      "classic": false
    }
  ],
  "scoringConfig": {
    "forms": {
      "COG-CLASSIC-48": {
        "items": 48,
        "perDimension": 6,
        "fixed": true
      },
      "COG-FORM-64": {
        "items": 64,
        "perDimension": 8,
        "fixed": false
      },
      "COG-FORM-80": {
        "items": 80,
        "perDimension": 10,
        "fixed": false
      }
    },
    "noIQ": true,
    "noPercentile": true,
    "note": "不同试卷版本未经等值性验证，原始分数不可直接比较。"
  }
};
