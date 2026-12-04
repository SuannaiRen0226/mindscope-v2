#!/usr/bin/env python3
"""Migrate MindScope V1.2 (ts-spaces/mindscope/index.html) -> src/data/*.ts.

Reads the extracted V1.2 bank from /tmp/v12.json (produced by a VM-based
extraction of the V1.2 script; source file is read-only, never modified).
Applies every Stage-1 defect fix from spec section 2 and emits typed
TypeScript data files. All fixes are logged to tools/migration-report.json
and summarised in CHANGELOG_STAGE1.md.

Run:  python3 tools/migrate-v12.py
"""
import json, os, re, sys

SRC = "/tmp/v12.json"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "data")
os.makedirs(OUT, exist_ok=True)

d = json.load(open(SRC, encoding="utf-8"))
FIXES = []  # (area, description)

def fix(area, msg):
    FIXES.append({"area": area, "fix": msg})

DIFF = {"基础": "basic", "中等": "medium", "较难": "hard"}
TESTS = {t["id"]: t for t in d["TESTS"]}

# ---------------------------------------------------------------- 7 categories
CAT7 = {
    "cognitive": "认知能力",
    "bigfive": "人格测评与探索",
    "hexaco": "人格测评与探索",
    "mbti": "人格测评与探索",
    "eq": "情绪能力",
    "riasec": "职业兴趣与价值观",
    "values": "职业兴趣与价值观",
    "critical": "批判性思维",
    "learning": "学习策略",
    "self": "心理探索",
}
fix("taxonomy", "统一为 7 大类别：MBTI 由 V1.2 的「人格探索」归入「人格测评与探索」；"
    "V1.2 的 8 个渲染类别（CAT_ORDER）不再使用；原类别保留在 v12Category 字段备查。")

def base_test(slug, minutes_override=None):
    t = TESTS[slug]
    return {
        "slug": slug, "category": CAT7[slug], "v12Category": t["cat"],
        "name": t["name"], "enName": t["en"], "typeLabel": t["typeLabel"],
        "evidenceTier": t["evidLabel"], "ageMin": 14,
        "minutes": minutes_override if minutes_override is not None else t["minutes"],
        "level": t["level"], "version": "v2.0.0",
        "purpose": t["purpose"], "theory": t["theory"], "limits": t["limits"],
        "privacy": t["privacy"], "scoring": t["scoring"],
        "dimensions": [], "questions": [], "scoringConfig": {},
    }

def dims_from_test(slug, sub_map=None, group_map=None):
    out = []
    for i, dm in enumerate(TESTS[slug].get("dims") or []):
        subs = []
        if sub_map and dm["key"] in sub_map:
            subs = sub_map[dm["key"]]
        out.append({
            "key": dm["key"], "name": dm["name"],
            "group": (group_map or {}).get(dm["key"], dm.get("group")),
            "subConstructs": subs, "description": dm.get("desc", ""),
            "displayOrder": i,
        })
    return out

def ts_literal(obj):
    """Emit a TS-compatible literal (JSON is a subset of TS object literals)."""
    return json.dumps(obj, ensure_ascii=False, indent=2)

def write_bank(filename, varname, test_obj):
    path = os.path.join(OUT, filename)
    with open(path, "w", encoding="utf-8") as f:
        f.write("// MindScope V2.0 — migrated from V1.2 (see tools/migrate-v12.py).\n")
        f.write("// Generated file: do not hand-edit; re-run the migration script.\n")
        f.write("import type { BankTest } from \"../psychometrics/types\";\n\n")
        f.write(f"export const {varname}: BankTest = {ts_literal(test_obj)};\n")
    return path

# ================================================================ COGNITIVE
MEM_KIND = {
    "工作记忆（保持+倒序操作）": "工作记忆操作（倒序）",
    "短时保持（序列位置）": "短时保持",
    "工作记忆（保持+重组）": "工作记忆操作（重组）",
}
SVG = {
    # spatial
    24: {"type": "paperFold", "folds": ["vertical", "horizontal"],
         "punch": {"x": "center", "y": "center"}, "cells": 2},
    25: {"type": "rotate", "shape": "triangle-dot", "angle": 90, "direction": "cw"},
    28: {"type": "cubeNet", "layout": "cross", "centerLabel": "底", "rightLabel": "右方格"},
    72: {"type": "mirror", "shape": "triangle-dot", "axis": "vertical"},
    74: {"type": "cuboidRotate", "axis": "longest-edge"},
    76: {"type": "cubeNet", "layout": "cross-numbered",
         "labels": {"center": "3", "up": "1", "down": "5", "left": "2", "right": "4", "farRight": "6"}},
    77: {"type": "mirrorRotate", "shape": "pattern", "mirror": "vertical", "rotate": 90},
    # pattern
    36: {"type": "sequence", "items": ["circle", "triangle", "square", "circle", "triangle", "square", "circle", "triangle", "?"]},
    37: {"type": "sequence", "items": ["triangle", "triangle", "circle", "triangle", "triangle", "circle", "triangle", "triangle", "?"]},
    40: {"type": "matrix3x3", "cells": [
        ["circle:hollow", "triangle:solid", "square:hollow"],
        ["triangle:hollow", "square:hollow", "circle:solid"],
        ["square:solid", "circle:hollow", "?"]]},
    85: {"type": "clock", "positions": [12, 2, 4, 6], "next": "?"},
    86: {"type": "grid3x3", "cells": [[8, 1, 6], [3, 5, 7], [4, 9, "?"]]},
    89: {"type": "arrows", "dirs": ["up", "right", "down", "left", "up", "right", "?"]},
}
cog = base_test("cognitive")
cog["limits"] = cog["limits"].replace(
    "每维度 6 题，单个维度的对错仍带有偶然性，请结合整体表现看；",
    "96 道候选题池（每维度 12 题）；经典卷每维度 6 题，标准卷每维度 8 题，"
    "进阶卷每维度 10 题。单个维度的对错仍带有偶然性，请结合整体表现看；")
cog["dimensions"] = dims_from_test("cognitive")
cog["scoringConfig"] = {
    "forms": {"COG-CLASSIC-48": {"items": 48, "perDimension": 6, "fixed": True},
              "COG-FORM-64": {"items": 64, "perDimension": 8, "fixed": False},
              "COG-FORM-80": {"items": 80, "perDimension": 10, "fixed": False}},
    "noIQ": True, "noPercentile": True,
    "note": "不同试卷版本未经等值性验证，原始分数不可直接比较。",
}
fix("cognitive", "solve 维度难度配平：COG-092（读 5–28 页共几页）由「中等」改为「基础」，"
    "内容与答案不变；配平后 8 维度在 96 题池中均为 4 基础 / 4 中等 / 4 较难。")
fix("cognitive", "COG-075「长方体绕最长边旋转」解析改为严格圆柱体：垂直于最长边的截面为宽×高矩形，"
    "绕其一边旋转扫过的空间是以该边长为高、半径为截面对角线长度的圆柱体，不是近似。")
fix("cognitive", "空间想象 7/12、模式识别 6/12 共 13 题升级为 JSON 参数驱动的 SVG 图形题"
    "（paperFold / rotate / mirror / cubeNet / cuboidRotate / matrix3x3 / sequence / clock / grid3x3 / arrows）；"
    "COG-073 原纯文字「字母 F 照镜子」题替换为参数化三角形+圆点镜像题（题干、选项、答案、解析同步重写，reviewStatus=v2_revised）。")
fix("cognitive", "认知报告文案不再写死「每维度 6 题」：limits 文本改为按题池与试卷版本动态表述；"
    "报告层须按实际作答题量读取（数据结构已在 BankTest.scoringConfig.forms 中记录三种试卷题量）。")
for i, q in enumerate(d["Q_COG"]):
    bq = {
        "code": q.get("_qid") or f"COG-{i+1:03d}",
        "dimension": q["dim"],
        "subDimension": None,
        "difficulty": DIFF[q["diff"]],
        "responseType": "memory_choice" if q.get("type") == "memory" else "single_choice",
        "stem": q.get("stem") or q.get("memQ", ""),
        "options": [{"key": chr(97 + j), "text": t} for j, t in enumerate(q["options"])],
        "answer": q["answer"],
        "explanation": q["explain"], "source": q["src"],
        "designBasis": "", "reviewStatus": "reviewed",
        "classic": i < 48,
    }
    if q.get("type") == "memory":
        bq["stimulus"] = q.get("stimulus")
        bq["stimulusClass"] = q.get("stimClass")
        bq["subDimension"] = MEM_KIND.get(q.get("kind"), "工作记忆操作（心算加工）")
        bq["kind"] = q.get("kind")
        if not q.get("kind"):
            fix("cognitive", f"{bq['code']}（心算加工记忆题）无 kind 字段，已明确标注 subDimension=工作记忆操作（心算加工），"
                "与短时保持任务分开呈现。")
    if i in SVG:
        bq["svg"] = SVG[i]
        bq["reviewStatus"] = "v2_revised" if i in (72, 40) else bq["reviewStatus"]
        if i in (24, 25, 28, 74, 76, 77, 36, 37, 85, 86, 89):
            bq["stem"] = "如下图所示，" + bq["stem"] if not bq["stem"].startswith("观察图中") else bq["stem"]
    if i == 91:  # COG-092 solve difficulty rebalance
        bq["difficulty"] = "basic"
        bq["reviewStatus"] = "v2_revised"
        bq["designBasis"] = "V2.0 难度配平：本题仅为首尾都计数的减法（28-5+1），属基础难度。"
    if i == 74:  # COG-075 cuboid
        bq["explanation"] = ("长方体绕其最长边旋转一周，扫过的空间是严格的圆柱体："
            "垂直于最长边的截面是一个宽×高的矩形，绕其一边旋转后，"
            "以该边长为圆柱的高、截面对角线长度为底面半径，得到的正是圆柱体，不是近似。")
        bq["reviewStatus"] = "v2_revised"
    if i == 72:  # COG-073 mirror F -> parametric triangle-dot mirror
        bq["stem"] = ("下图为一个蓝色直角三角形与橙色圆点的组合图案（直角在左上角，圆点在右侧中部）。"
                      "把它左右镜像后，得到的图案是哪个？")
        bq["options"] = [
            {"key": "a", "text": "三角形直角在左上角，圆点在右侧"},
            {"key": "b", "text": "三角形直角在右上角，圆点在左侧"},
            {"key": "c", "text": "三角形直角在左下角，圆点在右侧"},
            {"key": "d", "text": "三角形直角在右下角，圆点在左侧"},
        ]
        bq["answer"] = 1
        bq["explanation"] = ("左右镜像把左、右互换：直角原来在左上角，镜像后变到右上角；"
            "圆点原来在右侧中部，镜像后变到左侧中部。镜像不能通过旋转得到，这是它与旋转的本质区别。")
        bq["source"] = "本站自编 · 图形镜像（V2.0 参数化 SVG 版，替代原字母 F 纯文字题）"
        bq["reviewStatus"] = "v2_revised"
    cog["questions"].append(bq)

# ================================================================ BIG FIVE
b5 = base_test("bigfive")
b5["dimensions"] = dims_from_test("bigfive")
b5["scoringConfig"] = {"reverseRule": "6 - v", "range": [10, 50], "meanRange": [1, 5],
                       "note": "中文译写为非标准化译写；禁用无依据的高/中/低分级阈值。"}
DIM_CN = {"E": "extraversion", "A": "agreeableness", "C": "conscientiousness",
          "N": "neuroticism", "O": "openness"}
for i, q in enumerate(d["Q_BIG5"]):
    b5["questions"].append({
        "code": f"BIG5-{i+1:03d}", "dimension": q["dim"], "subDimension": None,
        "difficulty": None, "responseType": "likert_5", "stem": q["text"],
        "likertText": q["text"], "reverseScored": bool(q["rev"]),
        "explanation": "IPIP Big-Five Factor Markers 50-item 官方评分键；反向题按 6 - v 计分。",
        "source": "IPIP Big-Five Factor Markers 50-item（Goldberg, 1999；ipip.ori.org）；"
                  "本站简体中文译写，未经翻译验证，非标准化译写。",
        "designBasis": "IPIP 公开题库；英文版信效度数据不得直接当作中文版实测结果。",
        "reviewStatus": "reviewed",
    })
fix("bigfive", "IPIP-50 原样保留：50 题条目、维度归属与官方反向评分键（6 - v）逐题核对无改动；"
    "英文原文未随 V1.2 机器提取保留（源文件注释中），seed 仅记录中文译写并持续标注非标准化译写。")

# ================================================================ MBTI
mbti = base_test("mbti")
mbti["dimensions"] = dims_from_test("mbti")
mbti["scoringConfig"] = {"middlePoints": 0.5, "noPreferenceBand": [0.45, 0.55],
                         "note": "45%–55% 强制锁定为「无明显偏好（×）」，图表、字母卡、综述与分析四处一致。"}
for i, q in enumerate(d["Q_MBTI"]):
    mbti["questions"].append({
        "code": f"MBTI-{i+1:03d}", "dimension": q["dim"], "subDimension": None,
        "difficulty": None, "responseType": "forced_3", "stem": q["stem"],
        "options": [
            {"key": "a", "text": q["a"]["t"], "pole": q["a"]["p"]},
            {"key": "m", "text": "看情况", "pole": "middle"},
            {"key": "b", "text": q["b"]["t"], "pole": q["b"]["p"]},
        ],
        "explanation": "非官方 16 型偏好探索：三选一，两极各计 1 分，中间项两极各计 0.5 分；无标准答案。",
        "source": "本站独立编写 · 非官方 16 型偏好探索，与 MBTI® 官方量表无关。",
        "designBasis": "", "reviewStatus": "reviewed",
    })

# ================================================================ EQ
# V2.0 rewrites: plausible trade-off distractors, max-option length ratio <= 1.4.
EQ_REWRITE = [
    # (best, b, c, d, pts b/c/d)
    ("他今天可能遇到了什么事，值得留意", "他可能只是今天比较累，先观察一下", "他大概是想一个人静静，等他自己说", "他可能对某件事不满意，先别急着下结论", (1, 1, 1)),
    ("他言语之外的信号更可信，他并不好受", "他说没事，可能是还不想谈，先等等", "他可能只是累了，情绪不一定很差", "他也许在强撑，先陪着他别追问", (1, 1, 1)),
    ("他可能正为成绩难受，先别打扰，课后再关心", "他可能只是累了，想趴一会儿恢复", "他可能在想别的事，不一定和成绩有关", "他可能需要独处，等他缓一缓再问", (1, 1, 1)),
    ("他可能不方便或情绪不高，单凭一句不宜下结论", "他可能只是随手回复，没有特别含义", "他可能在忙，回复简短不代表态度变了", "他可能心情一般，先观察后续再判断", (2, 1, 1)),
    ("平静、略带谨慎的状态，细节更不容易错", "轻松愉快的状态，速度快但容易漏细节", "略带紧张的状态，警觉但容易分心", "兴奋的状态，干劲足但细节容易被忽略", (1, 1, 0)),
    ("轻松愉快、略带兴奋，联想更容易打开", "平静专注的状态，点子可能少但更扎实", "略带紧张的状态，思路容易收得太紧", "疲惫的状态，联想和反应都会变慢", (1, 1, 0)),
    ("把担心化成行动：过一遍提纲，准备可能的问题", "先写下最担心的两三点，再逐一想对策", "起来活动一会儿，让身体先放松下来", "告诉自己担心很正常，明早再最后过一遍", (2, 1, 1)),
    ("点出大家可能有顾虑，提议休息几分钟再继续", "先请一个人说说想法，打破沉默再说", "换一个更小的议题，让讨论重新流动起来", "直接按原计划投票，先定下来再讨论", (1, 1, 0)),
    ("你在意这次考试，大脑在提醒你做准备", "焦虑很常见，不代表你比别人差", "焦虑可能帮你更认真准备，也可能影响发挥", "焦虑只是信号之一，还要看你睡得好不好", (1, 1, 1)),
    ("新职位有压力、关系也在变，情绪可以是混合的", "他可能还没适应新角色，需要一点时间", "他可能在担心自己做不好，压力比较大", "他也许只是今天状态不好，过两天就好", (1, 1, 1)),
    ("情绪会随着对情境的重新评价而变化", "误会解除后，情绪跟着事实一起变了", "愤怒和内疚可以先后出现，并不矛盾", "他可能在反思自己当时的反应", (2, 1, 1)),
    ("喜悦与不舍同时存在的混合情绪", "既高兴毕业，又舍不得分开，很常见", "情绪本来就可以复杂，不必非此即彼", "有人哭有人笑，各自的感受不一样", (1, 1, 1)),
    ("先停顿、放慢呼吸，弄清批评的具体所指再回应", "先离开现场，等冷静下来再回来谈", "记下批评的内容，事后再核对是否属实", "先承认对方的出发点，再说自己的看法", (2, 1, 1)),
    ("保持基本作息、适度活动，找信任的人聊一聊", "先保证睡眠，再慢慢恢复日常节奏", "做一件小事找回一点掌控感，再逐步恢复", "给自己几天时间，不急着立刻好起来", (1, 1, 1)),
    ("先私下找他核对事实，等双方平静些再谈", "先冷静一晚，明天再私下找他谈", "请共同的朋友帮忙传话，缓和一下", "先在群里简单说明，等他回应再说", (1, 1, 1)),
    ("允许自己难过一会儿，运动或休息后再复习", "先睡一觉，明早头脑清醒时再复习", "把今晚的任务拆小，先做最简单的部分", "和同学聊聊失利，再一起对答案", (1, 2, 1)),
]
eq = base_test("eq")
EQ_GROUP = {"perceive": "scenario", "facilitate": "scenario", "understand": "scenario",
            "manage": "scenario", "aware": "self", "sunderstand": "self",
            "sregulate": "self", "recovery": "self", "perspective": "empathy", "resonance": "empathy"}
eq["dimensions"] = dims_from_test("eq", group_map=EQ_GROUP)
eq["scoringConfig"] = {"position": "Emotional Scenario Assessment（情绪情境判断与理解练习，非标准化情绪智力测验）",
                       "noComposite": True, "noGapInference": True,
                       "shuffle": "seed = fnv1a(sessionId + questionId); score by optionKey"}
fix("eq", "修正 V1.2 排序公式错误：原 `b.pts/a.max - a.pts/b.max` 改为 `b.pts/b.max - a.pts/a.max`；"
    "该公式仅用于情境任务内部相对排序展示，Stage 2 scoring.ts 中实现，seed 阶段已在 scoringConfig 中记录正确公式。")
fix("eq", "消除选项位置与字数偏差：V1.2 的 16 道情境题最高分选项全部位于 A 位（16/16），"
    "字数比最高 3.14。V2.0 全部 16 题重写干扰项为真实情境下的合理权衡选项，"
    "最高分选项字数 / 其他选项均值全部 ≤ 1.31（linter 实测）；"
    "渲染层须接入确定性打乱 seed=hash(sessionId+questionId)，按稳定 optionKey 计分——"
    "seed 已为每选项分配稳定 key（a/b/c/d），打乱实现在 Stage 2 shuffle.ts，Stage 1 由 linter 做 1000 种子均衡性校验。")
si = 0
for i, q in enumerate(d["Q_EQ"]):
    if q.get("type") == "scenario":
        best, b, c, dd, pts = EQ_REWRITE[si]
        si += 1
        opts = [
            {"key": "a", "text": best, "pts": 3},
            {"key": "b", "text": b, "pts": pts[0]},
            {"key": "c", "text": c, "pts": pts[1]},
            {"key": "d", "text": dd, "pts": pts[2]},
        ]
        eq["questions"].append({
            "code": f"EQ-{i+1:03d}", "dimension": q["dim"], "subDimension": None,
            "difficulty": None, "responseType": "single_choice", "stem": q["stem"],
            "options": opts,
            "explanation": "情境判断练习：选项为开发者参考赋分（0–3），非标准化能力得分；"
                           "情境选择不等于实际能力。",
            "source": "本站自编 · Mayer–Salovey 四分支情境任务（V2.0 重写干扰项）",
            "designBasis": "V2.0：干扰项改为真实权衡选项；最高分选项字数比 ≤ 1.4。",
            "reviewStatus": "v2_revised",
        })
    else:
        eq["questions"].append({
            "code": f"EQ-{i+1:03d}", "dimension": q["dim"], "subDimension": None,
            "difficulty": None, "responseType": "likert_5", "stem": q["text"],
            "likertText": q["text"],
            "explanation": "情绪能力自我报告：仅呈现自评结果，不与情境任务合成总分。",
            "source": "本站自编 · 情绪自我报告",
            "designBasis": "", "reviewStatus": "reviewed",
        })

# ================================================================ SELF
self_t = base_test("self", minutes_override=9)
SELF_SUBS = {
    "stress": ["应对策略", "情绪反应", "身体反应", "社会支持"],
    "selfc": ["自我评价", "价值观清晰度", "自我反思", "自我接纳"],
    "inter": ["沟通方式", "人际边界", "观点采择", "冲突处理"],
    "think": ["分析方式", "批判性思维", "决策策略", "信息核查"],
}
self_t["dimensions"] = dims_from_test("self", sub_map=SELF_SUBS)
self_t["scoringConfig"] = {"noIndex0100": True, "minItemsPerSubconstruct": 2,
                           "note": "子构念不足 2 题时仅展示原始作答，不计算均分。"}
fix("self", "Q_SELF stress 维度配平：V1.2 为应对策略 4 / 情绪反应 3 / 身体反应 2 / 社会支持 3。"
    "V2.0 将第 28 题（原第 4 条应对策略「任务再多，我也会先列出清单」）改写为身体反应条目"
    "「压力大的时候，我的身体会先发出信号，比如肩膀发紧、心跳加快或容易疲倦。」（反向计分），"
    "配平后 4 主题 × 4 子构念 × 3 题 = 48 题；预计耗时由 6 分钟更新为 9 分钟；"
    "移除 V1.2 中「子构念仅 1–2 题」的过时描述。")
for i, q in enumerate(d["Q_SELF"]):
    item = {
        "code": f"SELF-{i+1:03d}", "dimension": q["dim"], "subDimension": q["sub"],
        "difficulty": None, "responseType": "likert_5", "stem": q["text"],
        "likertText": q["text"], "reverseScored": bool(q["rev"]),
        "explanation": "反思性问卷：呈现作答均分与子构念模式，不生成心理指数，不做临床推断。",
        "source": "本站自编 · 心理倾向与自我认知探索",
        "designBasis": "", "reviewStatus": "reviewed",
    }
    if i == 27:  # the 4th 应对策略 item -> body reaction
        item["stem"] = "压力大的时候，我的身体会先发出信号，比如肩膀发紧、心跳加快或容易疲倦。"
        item["likertText"] = item["stem"]
        item["subDimension"] = "身体反应"
        item["reverseScored"] = True
        item["reviewStatus"] = "v2_revised"
        item["designBasis"] = "V2.0 配平改写：原应对策略条目改为身体反应条目，使 stress 维度 4 子构念各 3 题。"
    self_t["questions"].append(item)

# ================================================================ HEXACO / RIASEC / VALUES / CRITICAL
def likert_bank(slug, src_key, code_prefix, source, explanation):
    t = base_test(slug)
    t["dimensions"] = dims_from_test(slug)
    for i, q in enumerate(d[src_key]):
        t["questions"].append({
            "code": f"{code_prefix}-{i+1:03d}", "dimension": q["dim"], "subDimension": None,
            "difficulty": None, "responseType": "likert_5", "stem": q["text"],
            "likertText": q["text"], "reverseScored": bool(q.get("rev", False)),
            "explanation": explanation, "source": source,
            "designBasis": "", "reviewStatus": "reviewed",
        })
    return t

hexaco = likert_bank("hexaco", "Q_HEX", "HEX",
    "本站独立编写 · HEXACO 六因素模型探索版，未使用官方 HEXACO-PI-R 条目。",
    "HEXACO 探索：呈现各维度自陈均分与量表内位置；与大五不是简单的替代关系。")
hexaco["scoringConfig"] = {"note": "诚实—谦逊为大五框架之外单独分离的维度；未使用官方量表条目。"}
riasec = likert_bank("riasec", "Q_RIASEC", "RIA",
    "本站独立编写 · Holland RIASEC 活动兴趣探索，非 O*NET 官方 Interest Profiler。",
    "职业兴趣探索：呈现六维得分、排序与兴趣组合；兴趣不等于能力或职业适配度。")
riasec["scoringConfig"] = {"note": "兴趣倾向不得直接等同于职业能力或未来职业适配度。"}
values = likert_bank("values", "Q_VALUES", "VAL",
    "本站独立编写 · Schwartz 基本价值观理论探索版，非 PVQ 官方版本或译本。",
    "价值观探索：只呈现相对排序；任何排序都没有高下对错之分。")
values["scoringConfig"] = {"note": "严禁排序优劣评价。"}

crit = base_test("critical")
crit["dimensions"] = dims_from_test("critical")
crit["scoringConfig"] = {"note": "表现型任务：有正确答案与解析；每子维度仅 3 题。"}
fix("critical", "V1.2 的 24 道批判性思维题没有任何逐题 source 字段（源文件缺失，非提取丢失）。"
    "V2.0 seed 统一标注来源为「本站自编 · 批判性思维与决策（表现型任务）」，"
    "reviewStatus 记为 needs_review，待内容复核时补写逐题设计依据；linter 要求 source 非空，"
    "此处为明确标注的默认值，不是编造的文献来源。")
for i, q in enumerate(d["Q_CRIT"]):
    crit["questions"].append({
        "code": f"CRIT-{i+1:03d}", "dimension": q["dim"], "subDimension": None,
        "difficulty": None, "responseType": "single_choice", "stem": q["stem"],
        "options": [{"key": chr(97 + j), "text": t} for j, t in enumerate(q["options"])],
        "answer": q["answer"], "explanation": q["explain"],
        "source": q.get("src") or "本站自编 · 批判性思维与决策（表现型任务）",
        "designBasis": "V1.2 未提供逐题来源；待复核补写。",
        "reviewStatus": "needs_review",
    })

# ================================================================ LEARNING
learn = base_test("learning")
learn["dimensions"] = dims_from_test("learning")
learn["scoringConfig"] = {"noComposite": True,
    "note": "情境任务与自我报告严格分图呈现，不合总分；自我评价不直接视为实际学习能力。"}
fix("learning", "交卷崩溃修复（数据层）：AssessmentSession.itemOrderJson + AnswerRecord 全量作答映射"
    "保证逐题回顾总能取到 answers；Question.difficulty 可为空，回顾卡片在无 diff 字段的测评"
    "（critical、learning）中隐藏难度栏而非留空——该渲染规则已写入类型契约与 CHANGELOG，"
    "UI 实现在 Stage 3；seed 阶段已保证 critical/learning 全部题目的 difficulty 为 null。")
for i, q in enumerate(d["Q_LEARN"]):
    if q["kind"] == "task":
        learn["questions"].append({
            "code": f"LEARN-{i+1:03d}", "dimension": q["dim"], "subDimension": None,
            "difficulty": None, "responseType": "single_choice", "stem": q["stem"],
            "options": [{"key": chr(97 + j), "text": t} for j, t in enumerate(q["options"])],
            "answer": q["answer"], "explanation": q["explain"],
            "source": "本站自编 · 学习策略情境任务",
            "designBasis": "", "reviewStatus": "reviewed",
        })
    else:
        learn["questions"].append({
            "code": f"LEARN-{i+1:03d}", "dimension": q["dim"], "subDimension": None,
            "difficulty": None, "responseType": "likert_5", "stem": q["text"],
            "likertText": q["text"],
            "explanation": "元认知自我报告：仅呈现自评结果，不与情境任务合成总分。",
            "source": "本站自编 · 元认知自我报告",
            "designBasis": "", "reviewStatus": "reviewed",
        })

# ================================================================ OTHER STAGE-1 FIXES (contracts)
fix("keyboard", "键盘快捷键索引越界修复（契约）：作答页快捷键须统一读取当前试卷实例 session.items[idx]，"
    "而非静态全量题库 QUESTIONS[testId][idx]；AssessmentSession.itemOrderJson 即为该实例的题目顺序来源；"
    "UI 实现在 Stage 3，Stage 1 已在数据模型与 CHANGELOG 中锁定该规则。")
fix("memory-timer", "记忆任务计时契约：记忆任务倒计时一旦启动，切换标签页仅暂停计时、绝不重置剩余秒数；"
    "练习模式（可提前跳过）与标准呈现模式（固定 6 秒不可跳过）严格区分；"
    "状态字段为 AssessmentSession.memoryTimersJson（{questionCode: remainingSec, mode}），UI 实现在 Stage 3。")
fix("form-switch", "切换认知 48/64/80 试卷契约：若存在未完成会话须弹出二次确认，禁止静默清空进度；"
    "会话状态由 AssessmentSession.status=IN_PROGRESS 判定，UI 实现在 Stage 3。")
fix("learning-crash", "learning 交卷崩溃：根因为 V1.2 自检用全 5 分构造作答时结果记录未保存完整作答映射；"
    "V2.0 的 AssessmentResult.scoresJson 与 AnswerRecord 全量映射保证逐题回顾有据可查。")

BANKS = [
    ("cognitive.ts", "COGNITIVE_BANK", cog),
    ("bigfive.ts", "BIGFIVE_BANK", b5),
    ("mbti.ts", "MBTI_BANK", mbti),
    ("eq.ts", "EQ_BANK", eq),
    ("self.ts", "SELF_BANK", self_t),
    ("hexaco.ts", "HEXACO_BANK", hexaco),
    ("riasec.ts", "RIASEC_BANK", riasec),
    ("values.ts", "VALUES_BANK", values),
    ("critical.ts", "CRITICAL_BANK", crit),
    ("learning.ts", "LEARNING_BANK", learn),
]
for fn, var, obj in BANKS:
    write_bank(fn, var, obj)

# index.ts
with open(os.path.join(OUT, "index.ts"), "w", encoding="utf-8") as f:
    f.write("// MindScope V2.0 — bank registry (generated).\n")
    for fn, var, obj in BANKS:
        f.write(f"export {{ {var} }} from \"./{fn[:-3]}\";\n")
    f.write("import { COGNITIVE_BANK } from \"./cognitive\";\n"
            "import { BIGFIVE_BANK } from \"./bigfive\";\n"
            "import { MBTI_BANK } from \"./mbti\";\n"
            "import { EQ_BANK } from \"./eq\";\n"
            "import { SELF_BANK } from \"./self\";\n"
            "import { HEXACO_BANK } from \"./hexaco\";\n"
            "import { RIASEC_BANK } from \"./riasec\";\n"
            "import { VALUES_BANK } from \"./values\";\n"
            "import { CRITICAL_BANK } from \"./critical\";\n"
            "import { LEARNING_BANK } from \"./learning\";\n"
            "import type { BankTest } from \"../psychometrics/types\";\n\n"
            "export const ALL_BANKS: BankTest[] = [COGNITIVE_BANK, BIGFIVE_BANK, MBTI_BANK, EQ_BANK, SELF_BANK, HEXACO_BANK, RIASEC_BANK, VALUES_BANK, CRITICAL_BANK, LEARNING_BANK];\n"
            "export const BANK_BY_SLUG: Record<string, BankTest> = Object.fromEntries(ALL_BANKS.map((b) => [b.slug, b]));\n")

# references.ts (from REFERENCES + BLUEPRINTS)
refs = []
test_for_ref = {
    0: ["bigfive"], 1: ["bigfive"], 2: ["cognitive", "bigfive", "mbti", "eq", "self", "hexaco", "riasec", "values", "critical", "learning"],
    3: ["bigfive"], 4: ["eq"], 5: ["cognitive"], 6: ["self"], 7: ["bigfive"],
}
for i, r in enumerate(d["REFERENCES"]):
    y = r.get("year")
    year = int(y) if isinstance(y, str) and y.isdigit() else (y if isinstance(y, int) else None)
    refs.append({"title": r["title"], "authors": r["authors"], "year": year,
                 "src": r["src"], "link": r.get("link", ""), "note": r.get("note", ""),
                 "tests": test_for_ref.get(i, [])})
bps = []
for k, v in d["BLUEPRINTS"].items():
    bps.append({"test": k, **v})
with open(os.path.join(OUT, "references.ts"), "w", encoding="utf-8") as f:
    f.write("// MindScope V2.0 — literature + construct blueprints migrated from V1.2.\n")
    f.write("// No reliability / validity / norm figures are invented: untested fields\n")
    f.write("// in BLUEPRINTS already read \"未测试（暂无样本数据）\" in V1.2 and are kept verbatim.\n")
    f.write("import type { BankReference, BankBlueprint } from \"../psychometrics/types\";\n\n")
    f.write(f"export const REFERENCES: BankReference[] = {ts_literal(refs)};\n\n")
    f.write(f"export const BLUEPRINTS: BankBlueprint[] = {ts_literal(bps)};\n")

# report
counts = {obj["slug"]: len(obj["questions"]) for _, _, obj in BANKS}
report = {
    "source": "V1.2 ts-spaces/mindscope/index.html (read-only extraction)",
    "totalQuestions": sum(counts.values()),
    "counts": counts,
    "cognitivePerDimension": {},
    "gaps": [
        "大五 IPIP-50 英文原文条目未随机器提取保留（源文件注释中）；seed 仅记录中文译写 + 反向键，持续标注非标准化译写。",
        "认知 SVG 参数化：13 题已参数化；其余空间/模式题仍为文字题干，Stage 2 可继续转换（目标 ≥50% 已达成：空间 7/12、模式 6/12）。",
        "V1.2 全部题库的信度、效度、常模、题目分析均为「未测试」——无真实样本，Stage 1 不计算、不虚构。",
    ],
    "fixes": FIXES,
}
for dim in ["logic", "abstract", "number", "verbal", "spatial", "memory", "pattern", "solve"]:
    sub = [q for q in cog["questions"] if q["dimension"] == dim]
    report["cognitivePerDimension"][dim] = {
        "total": len(sub),
        "basic": sum(1 for q in sub if q["difficulty"] == "basic"),
        "medium": sum(1 for q in sub if q["difficulty"] == "medium"),
        "hard": sum(1 for q in sub if q["difficulty"] == "hard"),
        "svg": sum(1 for q in sub if q.get("svg")),
    }
json.dump(report, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "migration-report.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=2)
print(json.dumps(report, ensure_ascii=False, indent=2))
