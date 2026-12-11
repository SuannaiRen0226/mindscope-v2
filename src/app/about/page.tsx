import Link from "next/link";
import { FileCheck2, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { APP_EDITION_NOTE, APP_RELEASE_LABEL } from "@/lib/version";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <header className="border-b border-slate-200 pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-mist-100 px-2.5 py-0.5 text-xs font-medium text-navy-700">
            MindScope {APP_RELEASE_LABEL}
          </span>
          <span className="text-xs text-slate-500">{APP_EDITION_NOTE}</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-navy-900 sm:text-3xl">
          关于 MindScope 与隐私伦理规范
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          MindScope（心智视界）致力于用透明的心理学模型与确定性软件工程，为用户提供克制、诚实且重视个人隐私的自我认知工具。
        </p>
      </header>

      <section className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-navy-900">
            <ShieldCheck className="h-5 w-5 text-mist-500" />
            1. 科学真实与非诊断原则
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            平台严禁把自研认知测试转换为“标准 IQ 分”或伪造全球百分位，严禁将双轨情商问卷标榜为商业标准 EQ 分，也不得把非官方 16 型人格探索或 PHQ-9 / GAD-7 / PSS-10 筛查量表当成临床诊断依据。所有真实完成样本量不足 N=30 的心理测量学统计均严格锁定不输出，未验证项一律标注「暂无经过验证的数据」。
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-navy-900">
            <FileCheck2 className="h-5 w-5 text-mist-500" />
            2. 评分与 AI 解耦机制
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            所有维度的客观正误统计、确定性种子选项洗牌、Likert/PSS 反向计分转换、MBTI 连续偏好分布与筛查总分全部由确定性服务器端算法完成；外部 AI 报告输出须通过结构化 Schema 与后置安全护栏双重复检（拦截虚构 IQ/百分位/临床确诊断言），超时或未通过护栏时自动降级为确定性规则报告引擎。
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-navy-900">
            <Lock className="h-5 w-5 text-mist-500" />
            3. 数据存储、保存期限与删除权
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            • <strong>匿名作答支持</strong>：无需注册即可完成测评，签名匿名令牌保存在浏览器 HttpOnly Cookie 中。
            <br />• <strong>数据最小化</strong>：服务器运行日志绝不打印原始选项或个人文本，API 密钥严格隔离在服务端。
            <br />• <strong>保存期限</strong>：标准模式下历史记录保留以便用户跨期对比变化；精简模式下可自行管理清理周期，且您随时可在
            <Link href="/profile" className="text-navy-700 underline">
              个人中心
            </Link>
            删除单条记录或一键清空全部数据（级联清除会话、作答明细、结果与 AI 报告）。
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-navy-900">
            <UserCheck className="h-5 w-5 text-mist-500" />
            4. 《个人信息保护法》与未成年人保护
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            依据中国大陆《个人信息保护法》及未成年人网络保护原则，所有测评在开始前均设明示知情同意环节。对于未满 14 周岁的受测者，系统要求勾选专门的监护人陪同知情同意确认分支并留存同意版本记录，未确认前禁止创建测评会话。
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6 text-xs leading-relaxed text-amber-950">
        <p className="font-semibold">心理健康紧急求助提醒</p>
        <p className="mt-1.5">
          本平台测评仅面向日常自我认知与心理科普反思。如果您或身边亲友正经历持续的情绪危机、强烈痛苦、自伤念头或明显社会功能受损，请第一时间联系当地三甲医院心理科/精神卫生中心或拨打 24 小时心理危机援助热线（全国统一心理援助热线：12356）。
        </p>
      </section>
    </div>
  );
}
