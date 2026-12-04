# MindScope V2.0 — CHANGELOG_STAGE2.md（阶段二）

基准：阶段一完成态（Next.js 15 + TypeScript strict + Prisma 6.19.3，387 题已落库）。
阶段一的 schema / seed / linter 行为未改动；唯一例外是下述「阶段二发现的真实缺陷」
中的渲染修复与 5 道题的 SVG 参数补齐（题干/选项/答案/解析均未改动）。

## 新增文件

| 文件 | 内容 |
|---|---|
| `src/psychometrics/shuffle.ts` | fnv1a + xorshift32；`seed = hash(sessionId + questionId)`；选项洗牌（按键计分）、分层平衡抽题、维度轮转交错。纯 TS |
| `src/psychometrics/scoring.ts` | 10 套测评确定性评分引擎 + 认知 48/64/80 组卷 + `scoreTest` 分发。纯 TS |
| `src/psychometrics/stats.ts` | 项目分析与信度统计；N < 30 门限锁。纯 TS |
| `src/components/svg-tasks/geometry.ts` | 折纸展开孔位、罗盘方位、箭头角度（纯 TS，可单测） |
| `src/components/svg-tasks/MatrixTasks.tsx` | 3×3 矩阵 / 九宫格 / 序列 / 时钟 / 箭头 |
| `src/components/svg-tasks/RotateMirror.tsx` | 平面旋转 / 镜像 / 镜像+旋转 / 罗盘 |
| `src/components/svg-tasks/CubeNet.tsx` | 正方体展开 / 长方体旋转 / 双正方体拼合 / 立体视图 |
| `src/components/svg-tasks/PaperFold.tsx` | 折纸打孔（孔位由折叠线展开计算） |
| `src/components/svg-tasks/ZoomableSvg.tsx` | 放大查看：按钮 + 遮罩对话框，关闭按钮、Esc、点击遮罩关闭 |
| `tests/unit/shuffle.test.ts`（11） | 哈希/PRNG 确定性、选项洗牌、1000 种子均衡性 20%–30%、按键计分不变性 |
| `tests/unit/scoring.cognitive.test.ts`（13） | 48/64/80 组卷、难度配平、轮转无同维连续、记忆分组、计分与缺失/无效处理、IQ 与百分位恒 null |
| `tests/unit/scoring.likert-mbti-self.test.ts`（15） | 大五反向计分、MBTI 45%/55% 边界（含恰好 45% 与 55% 的合成 20 题银行）、self 子构念 < 2 题规则、HEXACO/RIASEC/values |
| `tests/unit/scoring.eq-learning.test.ts`（6） | EQ 三部分独立、修正排序公式、learning 两部分分开 |
| `tests/unit/stats.test.ts`（10） | N=29 门限锁、N=30 放行、Alpha 基准（全同向 ≈1、独立数据近 0）、r_it、p/D/缺失率/中位耗时已知值 |
| `tests/unit/svg-tasks.test.ts`（13） | 折纸展开孔位、罗盘方位、SVG 覆盖率（空间 12/12、模式 6/12、合计 18/24） |

## 修改文件

| 文件 | 改动 |
|---|---|
| `src/psychometrics/types.ts` | `SvgParams` 增加 `"compass" \| "solidView" \| "cubePair"` 三种类型（附防泄露注释） |
| `src/components/svg-tasks/SvgTask.tsx` | 改写为按类型分发到四类组件，外包 `ZoomableSvg`；未知类型仍返回 null |
| `src/data/cognitive.ts` | 仅 5 道题补 SVG 参数并标 `reviewStatus: v2_revised`：COG-027 cubeNet（未标注展开图）、COG-028 compass（起始北，左转+后转）、COG-030 compass（起始东北 45°，顺时针 135°+逆时针 90°）、COG-074 solidView（圆柱侧面图）、COG-076 cubePair（双正方体拼合）。题干、选项、答案、解析、难度均未改动。注意：该文件头注「Generated file: do not hand-edit」，本次手工补齐是阶段二 SVG 任务的既定内容；若日后重跑 `tools/migrate-v12.py`，须先把这 5 处 SVG 参数并入迁移脚本，否则会被覆盖 |

## 评分规则（已实现，见 scoring.ts）

- 认知：48 经典固定卷（classic 标记，6/维）；64 标准卷每维 8 题、难度取数 3/3/2 按维度轮转；80 进阶卷每维 10 题、难度取数 4/3/3 按维度轮转；抽题为确定性种子洗牌（种子 `mindscope-v2:<form>:<dim>`）。非记忆维度轮转交错；记忆题强制成块呈现（短时保持组在前、工作记忆操作组在后）。`iq` 与 `percentile` 字段恒为 null；附「三卷未经等值验证，原始分不可直接比较」提示。
- 大五：反向 6 − v；原始总分 10–50、均分 1–5、量表内相对位置（维度排名与偏离总均分）；不完整作答时原始总分记 null、均分按已作答题计；`levelThresholds` 恒为 null；中文译写标注非标准化译写。
- MBTI：中间项两极各 0.5 分；45%–55%（含边界）强制锁定无明显偏好（×）；typeCode 与各维度 preference 同源，渲染契约写入结果。
- EQ：情境（四分支，选项 pts 0–3，分支满分按各题最高分之和）、自我报告、共情三部分独立；`composite` 恒为 null，`gapInference: "forbidden"`；分支排序用修正公式 `b.pts/b.max − a.pts/a.max`（V1.2 交叉分母公式已禁用，测试含反例）。
- self：主题均分 + 子构念均分；子构念已作答 < 2 题时均分记 null、仅保留原始作答值；`psychologicalIndex` 恒为 null。
- HEXACO / RIASEC / values：李克特均分；RIASEC 前三位组合代码 +「兴趣 ≠ 能力 ≠ 适配度」提示；values 相对排序 + `evaluativeLabels` 恒为 null。
- critical：逐题正误，8 子维度各 3 题；learning：情境任务正误与自我报告均分分开，`composite` 恒为 null。
- 通用：未知选项 key、越界序号、超出 1–5 的李克特值记入 `invalid` 并排除在计分外，不抛错；未作答记入 `missing`。

## 洗牌 / 统计（已实现）

- shuffle.ts 与阶段一 linter 同一契约（fnv1a + xorshift32，seed = sessionId + questionId）；1000 种子下四选项题正确/最高分选项各位置频率 20%–30%（linter 门禁 + 单元测试双重校验）。
- stats.ts：N < 30 返回 `INSUFFICIENT_SAMPLE` + 当前 N，不返回任何统计值；N ≥ 30 计算表现型 p、D（上下 27%）、选项分布、缺失率、中位耗时，以及自陈量表 Cronbach's Alpha、校正题总相关 r_it、r_it < 0 的反向题异常预警；结果标注「当前平台样本的初步探索统计（非全国常模）」。

## SVG 覆盖率（实测）

- 阶段一：空间 7/12、模式 6/12，合计 13/24（54%）。
- 阶段二：空间 12/12（100%）、模式 6/12（50%），合计 18/24（75%），超过 ≥50% 目标。
- 模式识别剩余 6 道数列/字母序列题（COG-039/040/042/085/088/089）保留文字呈现，见缺口清单。

## 阶段二发现的真实缺陷与缺口清单

### 已修复

1. **阶段一 `mirror` 渲染泄露答案（渲染缺陷，非题库）**：`SvgTask.tsx` 的 mirror 分支画的是镜像后的图形，恰好就是 COG-073 的正确选项 B（直角在右上角、圆点在左侧）。已改为画原图 + 标注镜像轴；`rotate` / `mirrorRotate` 同样只画原图 + 变换说明。题库数据未改动。
2. **测试期望算错（测试缺陷，非实现）**：大五部分作答测试把 O 维全答 4 分的原始分期望写成 40，实际 O 维含反向题，正确值为 34；已修正测试，评分实现无误。

### 未完成 / 需后续处理（未静默修改）

1. **COG-074 题干自相矛盾**：题干为「从正上方俯视一个直立的圆柱体（平放在桌面上）」——「直立」与「平放」矛盾；答案 B（圆形）与解析均按「直立」成立。本阶段只补了侧面示意图，未改题干/答案，需内容复核时定稿（建议删除「（平放在桌面上）」或改题为平放圆柱的俯视长方形，两种改法答案不同，必须二选一，不能并存）。
2. **记忆题 3 道缺子维度标注**：COG-034 / COG-036 / COG-083 的 `subDimension` 为空且无 `stimulus`，题干为心算操作题。评分按规则归入「工作记忆操作」组（`classifyMemoryItem`：仅 `短时保持` 为保持组，其余为操作组），题库未改；建议后续在题库中补标 `subDimension`，或在阶段五后台复核时确认。
3. **模式识别 6 道数列/字母序列题保留文字呈现**：COG-039/040（字母）、COG-042/085/088/089（数字）。序列本身即题干文字，转 SVG 只是把同一串字符换种字体渲染，无认知增益，故未转换；空间+模式合计覆盖率 75% 已达目标。
4. **EQ / 学习自陈题无反向题**：EQ 18 道李克特题与学习 12 道自陈题的 `reverseScored` 全部为空（即全部正向）。计分按现有键执行（无反向可翻）；是否需要补反向题以控制默认同意倾向，属内容设计问题，留待后续复核，不在本阶段改题。
5. **批判性思维 24 题无逐题来源**（阶段一遗留，未变）：`source` 统一为本站自编，`reviewStatus=needs_review`。
6. **大五英文原文未迁移**（阶段一遗留，未变）：IPIP-50 仅中文译写 + 反向键，持续标注非标准化译写。
7. **eslint 不可用**（阶段一遗留，未变）：仓库只有 `.eslintrc.json`，ESLint 9 要求扁平配置，`npx eslint` 在加载配置阶段即失败；未纳入阶段二门禁，未擅自迁移配置。
8. **seed 需先 export .env**（阶段一变通的延续）：直接跑 `npx prisma db seed` 会因 `PRISMA_QUERY_ENGINE_LIBRARY` 未传入子进程而报 ECONNRESET；先 `set -a; source .env; set +a` 再跑即通过。网络正常的机器上不需要这一步。
9. **统计暂无真实样本**：`stats.ts` 的 N < 30 门限锁已实现并测试；当前数据库无任何作答会话与 `ResearchContribution` 记录，故无实测 Alpha / p / D 值可报告——这是门限锁的预期状态，不是缺失。

## 未做事项（阶段三及以后）

- 未做任何页面、答题交互、图表、API 路由、科学依据页（阶段三）。
- 未做 AI 层、PDF 导出、用户中心、合规删除（阶段四）；未做管理后台（阶段五）。
- 未改动 Prisma schema、seed.ts、linter.ts 的行为与门禁；数据库仍为 387 题（重跑 seed 后核对一致）。
