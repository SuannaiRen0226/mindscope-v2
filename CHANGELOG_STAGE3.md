# MindScope V2.0 — CHANGELOG 阶段三

## 范围

阶段三：核心前后端测评全流程、图表与科学依据页。只做阶段三，不做阶段四（AI 层、PDF 导出、登录态、历史对比、同意与删除）与阶段五（管理后台）。

## 新增页面与 API

- 首页 `/`：10 套测评卡片，题库总量与单次题量分开显示（认知 48 / 64 / 80 自选试卷）。
- 测试中心 `/tests`：六项组合筛选（搜索、分类、难度、时长、科学依据状态、收藏），收藏只保存在当前浏览器。
- 测试详情 `/tests/[slug]`：构念说明、适用年龄、预计耗时、流程与科学限制；认知提供 48 / 64 / 80 试卷选择；已有未完成会话时切换试卷/重新开始弹出二次确认。
- 答题页 `/quiz/[sessionId]`：断点续答（刷新后保留已答）、可折叠题号导航、键盘操作、SVG 放大弹窗（关闭按钮 + Esc + 点击遮罩关闭）、可暂停计时、记忆呈现器（练习模式可提前跳过 / 标准模式固定 6 秒不可跳过，切换标签仅暂停不重置剩余秒数）。
- 结果页 `/results/[id]`：Recharts 分单位图表（不同计分单位不在同一坐标系），EQ 三部分独立图表独立刻度，MBTI 45%–55% 显示无明显偏好且图表/字母卡/综述/分析四处一致，逐题解析与逐题回顾。
- 科学依据 `/evidence`：每套测评 7 项证据、构念蓝图（含「不应作出的推断」）、参考文献、实时统计接口（N < 30 显示「未测试 / 实测样本不足」，不计算、不展示任何统计值）。
- API：`GET /api/tests`、`GET /api/tests/[slug]`、`POST /api/sessions`、`GET/PATCH /api/sessions/[id]`、`POST /api/sessions/[id]/submit`（确定性评分一次算完并冻结落库）、`GET /api/results/[id]`、`GET /api/stats/[slug]`。
- 主题切换：浅色 / 深色 / 跟随系统三态（`data-theme`）；动效 150–250 ms，完整尊重 `prefers-reduced-motion: reduce`。

## 修复项

- ESLint 无法运行（阶段二遗留）：仓库只有 `.eslintrc.json`（ESLint 9 拒绝加载），新增 `eslint.config.mjs`（FlatCompat + `next/core-web-vitals`），未禁用任何规则。`npx eslint .` 零错误。
- ESLint 误扫生成物（收尾发现）：首次 E2E 运行后，`playwright-report/` 与 `test-results/` 内的压缩 trace JS 被 ESLint 当作源码检查出 62 个错误；已将两者加入 ignores（生成物不属于源码），此后 `npx eslint .` 零错误。
- 交卷后 PATCH 触发 409（收尾发现，真 bug）：`QuizClient` 的 20 秒定时保存与卸载保存（`beforeunload` / cleanup）在交卷导航到结果页后仍向已提交会话发 PATCH，服务端正确返回 409，每套测评产生 2 条控制台报错。修复：新增 `submittedRef`，交卷开始即置位，`save` / 定时保存 / `onHide` 全部跳过已提交会话。
- SVG `height="auto"` 控制台报错（收尾发现）：`MatrixTasks` / `RotateMirror` / `CubeNet` / `PaperFold` 共 14 处 `<svg height="auto">`，浏览器报 `Expected length, "auto"`；已全部去掉 `height="auto"`（viewBox + `width="100%"` 已保证纵横比），认知 E2E 零 SVG 报错。
- 刷新丢答案竞态（收尾发现，真 bug）：作答保存有 400 ms 防抖，刷新发生在防抖窗口内会丢掉最后一题答案（断点续答 E2E 复现：刷新后只剩 1/2 题）。修复：`answersRef` 实时同步最新答案，`onHide` 用 keepalive 一并发出完整答案与用时；断点续答 E2E 通过。
- E2E 测试本身的两处错误（实现无误）：critical 结果页 `getByText(/逐题解析/)` 命中 3 处文案，改为按 heading 角色定位；断点续答用例连续答两次同一题（作答不自动跳题），改为答完第 1 题后点「下一题 →」再答第 2 题。
- 结果页导出入口：PDF / HTML 导出是阶段四功能，当前版本明确标注尚未实现，不提供假的下载链接；提示可用浏览器打印 / 另存为 PDF 保存本页结果。
- 阶段一、二行为未改动：评分引擎、洗牌、统计、seed 与 linter 均未改；Vitest 回归 82/82 通过（含阶段三新增的 bank-db 与 guest 测试）。

## 门禁结果

见 `stage3-gates.log`（真实完整输出）：

- `npx tsc --noEmit`：通过（exit 0）。
- `npx eslint .`：零错误（exit 0）。
- `npm run lint:bank`：PASS — 0 errors, 2 warning(s)（与阶段一、二相同的记忆题重复题干警告）。
- `npx vitest run`：8 个文件、82 个测试全部通过。
- `npm run build`：通过（13 条路由，8 个静态页）。
- Playwright 全量 E2E：12/12 通过（3.2 分钟），匿名用户完成全部 10 套测评（含 learning 交卷与 cognitive 64 题卷），另含断点续答与筛选/主题/证据页用例，零控制台报错。首次运行 11 项失败，根因与修复见上节「修复项」，全部修复后重跑全量通过。

## 未完成 / 缺口清单（阶段四、五）

- PDF / HTML 导出未实现（结果页已诚实标注）。
- AI 智能分析层未实现（无 `/api/results/[id]/ai-report`）。
- 登录态、个人中心历史纵向对比、两级同意、未成年人保护、一键硬删除未实现。
- 管理后台 `/admin` 未实现。
- 无真实作答样本：统计接口全部返回 N < 30 门限状态，这是预期状态，不是缺失。
- COG-074 题干自相矛盾、COG-034/036/083 缺子构念标注等阶段二内容复核项仍未改。
