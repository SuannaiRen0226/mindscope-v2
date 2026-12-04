# MindScope V2.0 — README_STAGE2.md（阶段二）

> 阶段二范围：确定性评分引擎、确定性洗牌/抽题、真实项目分析与信度统计、
> 参数化 SVG 认知图形组件扩展。
> 不包含：页面/API/图表（阶段三）、AI/PDF/用户中心（阶段四）、管理后台（阶段五）。
> 阶段一的 schema / seed / linter 行为未改动（除下述一处渲染缺陷修复与 5 道题的
> SVG 参数补齐，均已记入 CHANGELOG_STAGE2.md）。

## 新增文件

```text
src/psychometrics/
├── shuffle.ts        # fnv1a + xorshift32；seed = hash(sessionId + questionId)；
│                     # 选项洗牌、分层平衡抽题、维度轮转交错（纯 TS）
├── scoring.ts        # 10 套测评确定性评分引擎 + 认知 48/64/80 组卷（纯 TS）
└── stats.ts          # 项目分析与 Cronbach's Alpha / r_it；N < 30 门限锁（纯 TS）
src/components/svg-tasks/
├── geometry.ts       # 折纸展开孔位、罗盘方位、箭头角度等纯 TS 几何 helper
├── MatrixTasks.tsx   # 3×3 矩阵 / 九宫格 / 序列 / 时钟 / 箭头
├── RotateMirror.tsx  # 平面旋转 / 镜像 / 镜像+旋转 / 罗盘
├── CubeNet.tsx       # 正方体展开 / 长方体旋转 / 双正方体拼合 / 立体视图
├── PaperFold.tsx     # 折纸打孔（孔位由折叠线展开计算得出）
├── ZoomableSvg.tsx   # 放大查看：按钮 + 遮罩对话框，关闭按钮与 Esc 关闭
└── SvgTask.tsx       # 改写为按类型分发到上述四类组件并包一层 ZoomableSvg
tests/unit/
├── shuffle.test.ts / scoring.cognitive.test.ts
├── scoring.likert-mbti-self.test.ts / scoring.eq-learning.test.ts
├── stats.test.ts / svg-tasks.test.ts
```

## 评分规则摘要（实现即规则，详见 scoring.ts 注释与 CHANGELOG_STAGE2.md）

| 测评 | 规则要点 |
|---|---|
| 认知 | 逐题正误；48 经典固定卷 / 64 标准卷（每维 8 题，难度 3/3/2 轮转）/ 80 进阶卷（每维 10 题，难度 4/3/3 轮转）；非记忆维度轮转交错、无同维连续；记忆题强制成块呈现（短时保持组在前、工作记忆操作组在后）；`iq` / `percentile` 恒为 null；三卷未经等值验证，原始分不可直接比较 |
| 大五 | IPIP-50，反向题 6 − v；原始总分 10–50、均分 1–5、量表内相对位置（排名与偏离总均分）；无高/中/低阈值；中文标注非标准化译写 |
| MBTI | 三选一，两极各 1 分，中间项各 0.5 分；45%–55%（含边界）强制锁定无明显偏好（×），typeCode 与各维度 preference 同源 |
| EQ | 情境（四分支 0–3 参考赋分）、自我报告、共情（观点采择 vs 情绪共鸣）三部分独立计分；`composite` 恒为 null；禁止由分差推断高估/低估；分支排序用修正公式 `b.pts/b.max − a.pts/a.max` |
| self | 4 主题 × 4 子构念 × 3 题；反向后按主题与子构念报告均分；子构念已作答 < 2 题时仅展示原始作答、不计算均分；`psychologicalIndex` 恒为 null |
| HEXACO | 每维 4 题，李克特均分；探索性自编条目，不与官方量表等同 |
| RIASEC | 六维均分 + 前三位组合代码；兴趣 ≠ 能力 ≠ 适配度 |
| values | 七取向均分 + 相对排序；排序不作优劣评价 |
| critical | 逐题正误，8 子维度各 3 题；不换算标准化分数 |
| learning | 情境任务（逐题正误）与自我报告（均分）严格分开；`composite` 恒为 null |

## 洗牌与抽题契约

- `seed = fnv1a(sessionId + questionId)`，Fisher-Yates + xorshift32，与阶段一
  linter 的实现同一契约；计分一律按稳定 `optionKey`，不按显示位置。
- 1000 种子均衡性：四选项题的正确/最高分选项出现在各位置的频率须在 20%–30%
  （linter 门禁与 `shuffle.test.ts` 双重校验）。

## 统计门限

- `stats.ts` 只接受脱敏 `ResearchContribution` 形态的聚合输入。
- N < 30：返回 `status: "INSUFFICIENT_SAMPLE"` 与当前 N，不计算、不返回任何统计值。
- N ≥ 30：表现型每题难度指数 p、高低分组（上下 27%）区分度 D、选项分布、
  缺失率、中位耗时；自陈量表各维度 Cronbach's Alpha、每题校正题总相关 r_it、
  r_it < 0 的反向题异常预警。全部结果仅标注为「当前平台样本的初步探索统计」，
  严禁标注全国常模。

## SVG 覆盖率（实测）

- 空间想象 12/12（100%）、模式识别 6/12（50%），合计 18/24 = 75%（阶段二目标 ≥50%）。
- 阶段二新增：COG-027（cubeNet 未标注展开图）、COG-028（compass，起始北）、
  COG-030（compass，起始东北 + 135°/90° 转向）、COG-074（solidView 圆柱侧面图）、
  COG-076（cubePair 双正方体拼合）。5 题的 `reviewStatus` 已标为 `v2_revised`，
  题干、选项、答案、解析均未改动。
- 模式识别的 6 道数列/字母序列题（COG-039/040/042/085/088/089）保留文字呈现：
  序列本身即题干，图形化无增益；见 CHANGELOG_STAGE2.md 缺口清单。
- 防泄露规则：题干图永不画出变换结果。阶段一 `mirror` 渲染的是镜像后的图形，
  恰好就是 COG-073 的正确选项 B，本阶段已修复为画原图 + 标注镜像轴。
- 放大查看：每图带「放大查看」按钮，遮罩对话框含关闭按钮，支持 Esc 与点击遮罩关闭；
  阶段三答题页复用 `ZoomableSvg` 即可。
- 烟囱验证：18 道 SVG 题全部经 `react-dom/server` 渲染通过，均含 `<svg>` 与放大按钮。

## 本地运行（阶段二新增命令）

```bash
npm test                  # vitest run（68 个测试）
npx tsc --noEmit
npm run lint:bank         # 阶段一 linter（含 SVG 覆盖率与 1000 种子洗牌门禁）
```

重新 seed（已含 5 道新增 SVG 参数；数据库无作答会话时 seed 会替换题目）：

```bash
set -a; source .env; set +a   # 本机必需：直接跑 npx prisma db seed 时，
                               # .env 中的 PRISMA_QUERY_ENGINE_LIBRARY 未传入子进程，
                               # 会触发引擎下载 ECONNRESET（见下）
npx prisma db seed
```

## 阶段二门禁结果

真实命令输出全文见 `stage2-gates.log`（2026-12-04）：

| 门禁 | 结果 |
|---|---|
| `npm run test` | 6 文件，68/68 PASS |
| `npx tsc --noEmit` | exit 0 |
| `npm run lint:bank` | exit 0 — 0 errors，2 warnings（与阶段一相同，记忆题重复题干，合理情况） |
| `npx prisma db seed`（重跑，export .env 后） | exit 0 — tests=10 versions=10 dimensions=66 questions=387 evidence=10 references=17 |
| psql 直查 | questions=387，含 SVG 的题 18 道；COG-027/028/030/074/076 均为 v2_revised |
| SVG SSR 烟囱渲染 | 18/18 通过，均含 `<svg>` 与放大查看按钮 |

### 本机环境变通（诚实记录）

1. **seed 需先 export .env**：直接运行 `npx prisma db seed` 会在启动 Prisma Client
   时报 `ECONNRESET / aborted`（疑似未读到 `PRISMA_QUERY_ENGINE_LIBRARY` 而尝试下载引擎）。
   先 `set -a; source .env; set +a` 再跑即通过。这是阶段一引擎变通的延续，
   网络正常且 `npm install` 能下载引擎的机器上不需要这一步。
2. **eslint 不可用（阶段一遗留）**：仓库只有 `.eslintrc.json`，ESLint 9 要求
   `eslint.config.js`，`npx eslint …` 在加载配置阶段即失败，与阶段二代码无关；
   未纳入阶段二门禁，未擅自迁移配置（属阶段一脚手架问题，留待后续处理）。
3. **第一次门禁的一处测试失败（已修复）**：`scoreBigFive` 部分作答测试把 O 维
   全答 4 分的原始分期望写成 40，实际 O 维含反向题（反向题计 2 分），正确值为 34；
   是测试期望算错，评分实现无误。修正测试后 68/68 通过。
