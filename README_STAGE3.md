# MindScope V2.0 — README 阶段三

## 阶段三做了什么

核心前后端测评全流程打通：首页、测试中心、测试详情、答题页、结果页、科学依据页，以及匿名会话 / 断点续答 / 交卷 / 统计 API。评分仍由阶段二的纯 TS 确定性引擎完成，页面不重新算分。

## 本地运行

```bash
# 数据库（本机无 Docker 时用 apt 安装的 PostgreSQL 16，见 README_STAGE1.md）
pg_ctlcluster 16 main start
set -a; source .env; set +a
npx prisma db seed   # 幂等，已有 387 题时不再重复写入
npm run dev          # http://localhost:3000
```

## 门禁（见 stage3-gates.log，真实完整输出）

```bash
npm run build        # 通过
npx tsc --noEmit     # 通过
npx eslint .         # 零错误
npx playwright test  # 匿名用户完成全部 10 套测评（含 learning 交卷与 cognitive 64 题卷）
                     # + 断点续答 + 筛选/主题/证据页用例，零控制台报错
```

## 关键实现说明

- 匿名会话：HTTP-only 签名 Cookie（`src/lib/guest.ts`），无需注册即可完成全部 10 套测评。
- 交卷：`POST /api/sessions/[id]/submit` 调用阶段二评分引擎一次算完并冻结落库 `AssessmentResult`，保存完整作答映射；交卷后前端不再向已提交会话发 PATCH（`submittedRef` 守卫，见 CHANGELOG_STAGE3.md）。
- 记忆呈现：练习模式可提前跳过，标准模式固定 6 秒不可跳过；切换标签仅暂停计时，不重置剩余秒数。
- 图表：Recharts 分单位图表，不同计分单位不在同一坐标系；EQ 三部分独立图表独立刻度。
- 统计：`GET /api/stats/[slug]` 与科学依据页共用 `stats-service.ts`；N < 30 返回 `INSUFFICIENT_SAMPLE`，不计算、不展示任何统计值。
- 导出：PDF / HTML 导出是阶段四功能，结果页已诚实标注尚未实现，不提供假下载链接。

## 未做的工作（阶段四、五）

AI 智能分析层、PDF 导出、登录态、个人中心历史纵向对比、两级同意、未成年人保护、一键硬删除、管理后台 `/admin`。详见 CHANGELOG_STAGE3.md 的缺口清单。
