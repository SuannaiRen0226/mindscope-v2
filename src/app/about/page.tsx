// MindScope V2.0 — about page (Stage 4).
// Platform principles, scope boundaries, minors note, and the honest
// list of what has NOT yet been verified. Static content: no DB reads.
import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="fade-in">
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: "4px 0 4px" }}>关于 MindScope</h1>
      <p style={{ fontSize: 14, lineHeight: 1.8, margin: "0 0 16px" }}>
        MindScope（心智视界）是一个面向自我探索的心理测评平台，提供 10 套测评，全部匿名作答、无需登录。
        计分是确定性的：同一份作答在任何时候算出同一份结果；AI 只解读已经冻结的分数，不重新算分。
      </p>

      <section className="card" style={{ padding: 18, marginBottom: 16 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>平台原则</h2>
        <ul style={{ fontSize: 14, lineHeight: 1.9, margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>科学性优先于营销效果</strong>：没有验证数据的信度、效度、常模与百分位一律标注「暂无经过验证的数据」，不编造。
          </li>
          <li>
            <strong>不做临床诊断</strong>：所有测评均为自我探索工具，不能用于心理疾病的筛查、诊断或治疗建议；如有心理困扰，请寻求专业机构帮助。
          </li>
          <li>
            <strong>认知结果不换算正式 IQ</strong>：认知测评只报告各维度正确率，不折算智商分数，不提供人群排名。
          </li>
          <li>
            <strong>MBTI 为非官方探索模块</strong>：与 MBTI® 官方量表无关，结果只描述本次作答的偏好倾向，不作人格定论。
          </li>
          <li>
            <strong>匿名优先</strong>：不登录也可以完成全部测评；登录仅用于查看历史报告与纵向对比。
          </li>
          <li>
            <strong>数据最小化</strong>：不收集真实姓名与出生日期；脱敏研究贡献默认关闭，需主动勾选；账号可一键硬删除全部个人数据。
          </li>
        </ul>
      </section>

      <section className="card" style={{ padding: 18, marginBottom: 16 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>适用边界</h2>
        <ul style={{ fontSize: 14, lineHeight: 1.9, margin: 0, paddingLeft: 20 }}>
          <li>单次测评不能用于临床诊断、教育分流或招聘淘汰。</li>
          <li>自陈量表的结果会受作答状态、题目取样与测量误差影响；同一量表内不同维度的比较只在相同计分单位下有意义。</li>
          <li>纵向对比只并排展示原始分，未作显著性检验；分数变化不代表真实能力或人格发生了变化。</li>
          <li>AI 深度解读与本地规则解读都只是对本次分数的整理与解释，不增加新的结论；AI 服务不可用时自动降级为规则解读并透明标注。</li>
          <li>不同试卷版本未经等值验证，原始分不可跨版本直接比较。</li>
        </ul>
      </section>

      <section className="card" style={{ padding: 18, marginBottom: 16 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>未成年人说明</h2>
        <ul style={{ fontSize: 14, lineHeight: 1.9, margin: 0, paddingLeft: 20 }}>
          <li>注册时只需提供年龄段，不收集出生日期与真实姓名。</li>
          <li>未满 14 岁注册需要监护人知情同意，且默认不参与任何脱敏研究数据收集（服务端强制禁用）。</li>
          <li>14–17 岁用户在成人样本量表（大五人格、HEXACO、MBTI）上会看到青少年审慎解读提示：本测评主要基于成人样本开发，结果请审慎解读，不要与成人常模直接比较。</li>
        </ul>
      </section>

      <section className="card" style={{ padding: 18, marginBottom: 16 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px" }}>尚未完成实测验证的清单</h2>
        <p style={{ fontSize: 14, lineHeight: 1.8, margin: "0 0 8px" }}>
          以下内容尚未完成，平台不会用它们背书任何结论：
        </p>
        <ul style={{ fontSize: 14, lineHeight: 1.9, margin: 0, paddingLeft: 20 }}>
          <li>全部 10 套测评的实测信度（Cronbach&rsquo;s Alpha）与效度：实测样本不足 30 人时不计算、不展示。</li>
          <li>中国青少年常模与百分位：目前不存在经过验证的常模，不提供百分位排名。</li>
          <li>AI 深度解读：当前环境未配置真实模型，实际运行为本地确定性规则解读；模型解读的准确性未经实测验证。</li>
          <li>大五人格英文原文：源文件注释中未保留，未迁移；当前题库为简体中文非标准化译写。</li>
          <li>批判性思维 24 题逐题文献来源：逐题核对后未找到，标注为「无逐题文献来源」。</li>
          <li>EQ 与学习策略自陈题：目前无反向题（量表结构现状，未改写凑数）。</li>
          <li>管理后台（阶段五）：题库版本管理、脱敏研究数据查看等尚未实现。</li>
        </ul>
      </section>

      <p style={{ fontSize: 14 }}>
        <Link href="/tests">进入测试中心</Link> · <Link href="/evidence">查看科学依据</Link>
      </p>
    </div>
  );
}
