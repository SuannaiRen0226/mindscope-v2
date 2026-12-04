# MindScope V2.0 — CHANGELOG_STAGE1.md（阶段一）

基准：V1.2 静态空间 `mindscope`（10 套测评、387 道题），源文件
`~/workspace/ts-spaces/mindscope/index.html` 仅作只读提取，未做任何修改。
V1.2 空间本身保持原样，可随时回退。

## 迁移题数（实测，非目标值）

| 测评 | 题数 | 备注 |
|---|---:|---|
| cognitive 认知能力挑战 | 96 | 题池；每维 12 题；经典 48 / 标准 64 / 进阶 80 |
| bigfive 大五人格（IPIP-50） | 50 | 原样保留 |
| mbti 16 型偏好探索 | 36 | 每维 9 题 |
| eq 情绪能力评估 | 34 | 情境 16 + 自评 12 + 共情 6 |
| self 心理倾向与自我认知 | 48 | 4 主题 × 4 子构念 × 3 题 |
| hexaco HEXACO 人格探索 | 24 | 每维 4 题 |
| riasec 职业兴趣探索 | 30 | 每维 5 题 |
| values 个人价值观探索 | 21 | 每维 3 题 |
| critical 批判性思维与决策 | 24 | 每维 3 题 |
| learning 学习策略与元认知 | 24 | 情境任务 12 + 自我报告 12 |
| **合计** | **387** | 与 V1.2 一致，无增删（除下述 1 道改写） |

## 第 2 节强制缺陷清零（逐项）

1. **learning 交卷崩溃** — 数据层修复：`AssessmentSession.itemOrderJson` +
   全量 `AnswerRecord` 作答映射保证逐题回顾总能取到 answers；`Question.difficulty`
   可为空，回顾卡片在无 diff 字段的测评（critical、learning）中隐藏难度栏而非留空。
   渲染规则已写入类型契约与本清单，UI 实现在阶段三。
2. **eq 排序公式错误** — 原 `b.pts/a.max - a.pts/b.max` 改为 `b.pts/b.max - a.pts/a.max`；
   公式记录在 `EQ_BANK.scoringConfig`，实现在阶段二 `scoring.ts`。
3. **键盘快捷键索引越界** — 契约锁定：作答页快捷键统一读取当前试卷实例
   `session.items[idx]`，而非静态全量题库 `QUESTIONS[testId][idx]`；UI 实现在阶段三。
4. **eq 选项位置与字数偏差** — 实测 V1.2：16 道情境题最高分选项全部位于 A 位（16/16），
   字数比最高 3.14。V2.0 全部 16 题重写干扰项为真实情境下的合理权衡选项
   （原「1 条高情商教科书 + 3 条明显反面教材」已消除；个别干扰项的分值随之调整，
   见 `tools/migrate-v12.py` 的 `EQ_REWRITE`，属有记录的评分键修订）；
   最高分选项字数 / 其他选项均值全部 ≤ 1.31（linter 实测）。渲染层须接入确定性打乱
   `seed = hash(sessionId + questionId)`，按稳定 `optionKey` 计分——seed 已为每选项
   分配稳定 key，打乱实现在阶段二 `shuffle.ts`，阶段一由 linter 做 1000 种子均衡性校验。
5. **认知图形化升级与难度配平**
   - 空间想象 7/12、模式识别 6/12，共 13 题升级为 JSON 参数驱动的 SVG 图形题
    （paperFold / rotate / mirror / cubeNet / cuboidRotate / matrix3x3 / sequence /
     clock / grid3x3 / arrows），渲染器见 `src/components/svg-tasks/SvgTask.tsx`（阶段一基础组件）。
   - COG-073 原纯文字「字母 F 照镜子」题替换为参数化三角形+圆点镜像题
     （题干、选项、答案、解析同步重写，reviewStatus=v2_revised）。
   - solve 维度难度配平：COG-092（读 5–28 页共几页）由「中等」改为「基础」，
     内容与答案不变；配平后 8 维度在 96 题池中均为 4 基础 / 4 中等 / 4 较难。
   - COG-075「长方体绕最长边旋转」解析改为严格圆柱体：垂直于最长边的截面为宽×高矩形，
     绕其一边旋转后，以该边长为高、截面对角线长度为底面半径，得到的是严格的圆柱体，不是近似。
   - 认知报告文案不再写死「每维度 6 题」：limits 文本改为按题池与试卷版本动态表述；
     三种试卷题量记录在 `scoringConfig.forms`，报告层须按实际作答题量读取。
6. **Q_SELF 子构念配平与文案** — V1.2 stress 维度为应对策略 4 / 情绪反应 3 /
   身体反应 2 / 社会支持 3。V2.0 将第 28 题（原第 4 条应对策略「任务再多，我也会先列出清单」）
   改写为身体反应条目「压力大的时候，我的身体会先发出信号，比如肩膀发紧、心跳加快或容易疲倦。」
   （反向计分），配平后 4 主题 × 4 子构念 × 3 题 = 48 题；预计耗时由 6 分钟更新为 9 分钟；
   移除 V1.2 中「子构念仅 1–2 题」的过时描述。
7. **统一分类体系与交互边界**
   - 首页与测试中心统一为 **7 大类别**：认知能力、人格测评与探索、情绪能力、
     职业兴趣与价值观、批判性思维、学习策略、心理探索；MBTI 归入「人格测评与探索」。
     原 V1.2 类别保留在 `v12Category` 字段备查。
   - 记忆任务计时契约：倒计时一旦启动，切换标签页仅暂停计时、绝不重置剩余秒数；
     练习模式（可提前跳过）与标准呈现模式（固定 6 秒不可跳过）严格区分；
     状态字段为 `AssessmentSession.memoryTimersJson`，UI 实现在阶段三。
   - 切换认知 48/64/80 试卷契约：若存在未完成会话须弹出二次确认，禁止静默清空进度；
     会话状态由 `AssessmentSession.status = IN_PROGRESS` 判定，UI 实现在阶段三。

## 其他迁移发现（诚实记录）

- **批判性思维 24 题无逐题来源**：V1.2 源文件本身没有任何逐题 `src` 字段（非提取丢失）。
  V2.0 统一标注「本站自编 · 批判性思维与决策（表现型任务）」，`reviewStatus=needs_review`，
  待内容复核时补写逐题设计依据。
- **大五英文原文未迁移**：IPIP-50 英文原文条目只存在于 V1.2 源文件注释中，未随机器提取保留；
  seed 仅记录中文译写 + 反向键，持续标注非标准化译写。
- **V1.2 信度、效度、常模、题目分析全部为「未测试」**：无真实样本，阶段一不计算、不虚构；
  `PsychometricEvidence` 的 reliability / validity / norms 字段如实写入「暂无经过验证的数据」。
- **认知 SVG 覆盖率**：空间 7/12（58%）、模式 6/12（50%），均已达 ≥50% 目标；
  其余空间/模式题仍为文字题干，阶段二可继续转换。

## 门禁运行记录

- 第二次完整运行（2026-12-04）：`prisma generate`、`prisma migrate dev`、
  `prisma db seed`、`npm run lint:bank`、`tsc --noEmit` 全部 exit 0。
  linter：0 errors，2 warnings——认知记忆题两组重复题干（不同数字序列共用同一问法），合理情况。
- 第一次运行的失败均已修复并记录在 README_STAGE1.md（引擎下载、linter 的 EQ pts 校验、seed.ts Json 类型）。
- Prisma 实际解析版本 6.19.3（package.json 声明 ^6.1.0）；引擎 commit c2990dca591cba766e3b7ef5d9e8a84796e47ab7。

## 未完成 / 缺口清单（阶段二及以后）

- `scoring.ts` / `shuffle.ts` / `stats.ts` 未实现（阶段二门禁）。
- 全部页面、答题交互、图表、科学依据页未实现（阶段三）。
- AI 层、PDF 导出、用户中心、合规删除未实现（阶段四）。
- 管理后台未实现（阶段五）。
- 阶段一不产生任何实测信度、效度、常模数据；`stats.ts` 的 N < 30 门限锁在阶段二实现。
- Docker 在本机不可用（见 README_STAGE1.md）：`docker-compose.yml` 已提供，
  本地门禁改用 apt 安装的 PostgreSQL 16（`pg_ctlcluster 16 main`），数据库与连接方式如实记录。
