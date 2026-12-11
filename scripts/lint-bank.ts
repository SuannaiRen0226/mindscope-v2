import { SEED_TESTS } from "@/data/tests";
import { deterministicShuffleOptions } from "@/lib/psychometrics/shuffle";

interface LintIssue {
  level: "ERROR" | "WARN";
  test: string;
  code: string;
  message: string;
}

const EXPECTED_COUNTS: Record<string, number> = {
  cognitive: 64,
  mbti: 60,
  bigfive: 50,
  eq: 40,
  phq9: 9,
  gad7: 7,
  pss: 10,
};

const SPOILER_PATTERNS = [/（反向题）/, /\(反向题\)/, /【反向题】/, /\[反向\]/];

function runBankLint() {
  const errors: LintIssue[] = [];
  const warnings: LintIssue[] = [];
  const checks: string[] = [];

  const err = (test: string, code: string, message: string) =>
    errors.push({ level: "ERROR", test, code, message });
  const warn = (test: string, code: string, message: string) =>
    warnings.push({ level: "WARN", test, code, message });

  if (SEED_TESTS.length !== Object.keys(EXPECTED_COUNTS).length) {
    err(
      "global",
      "test-count",
      `预期 ${Object.keys(EXPECTED_COUNTS).length} 套测评，实际 ${SEED_TESTS.length} 套`
    );
  }

  let totalQuestions = 0;

  for (const test of SEED_TESTS) {
    const slug = test.slug;
    const expectedTotal = EXPECTED_COUNTS[slug];
    totalQuestions += test.questions.length;

    if (expectedTotal !== undefined && test.questions.length !== expectedTotal) {
      err(
        slug,
        "question-count",
        `预期 ${expectedTotal} 题，实际 ${test.questions.length} 题`
      );
    } else {
      checks.push(`${slug}: 题量 ${test.questions.length} OK`);
    }

    const dimCodes = new Set(test.dimensions.map((d) => d.code));
    const promptSet = new Set<string>();

    test.questions.forEach((q, idx) => {
      const qTag = `${slug}#${idx + 1}`;
      if (!dimCodes.has(q.dimensionCode)) {
        err(slug, "unknown-dim", `${qTag} 引用了未定义维度 ${q.dimensionCode}`);
      }
      if (!q.prompt.trim()) {
        err(slug, "empty-prompt", `${qTag} 题干为空`);
      }
      for (const pat of SPOILER_PATTERNS) {
        if (pat.test(q.prompt)) {
          err(slug, "spoiler-prompt", `${qTag} 题干包含剧透字样：${q.prompt}`);
        }
      }
      if (
        q.assessmentMode === "objective_task" ||
        test.category === "screening"
      ) {
        if (!q.explanation?.trim()) {
          err(slug, "empty-explanation", `${qTag} 缺少解析说明`);
        }
      } else if (q.assessmentMode === "self_report") {
        if (!q.explanation?.trim() && !q.theoreticalNote?.trim()) {
          err(
            slug,
            "empty-note",
            `${qTag} 自评题目缺少 explanation 或 theoreticalNote`
          );
        }
      } else if (q.assessmentMode === "situational_preference") {
        const validPoles = new Set([...q.dimensionCode.split(""), "middle"]);
        for (const opt of q.options) {
          if (!opt.pole || !validPoles.has(opt.pole)) {
            err(
              slug,
              "invalid-pole",
              `${qTag} 选项 ${opt.label} 的 pole (${opt.pole ?? "空"}) 不属于维度 ${q.dimensionCode}`
            );
          }
          if (!(opt.value > 0)) {
            err(
              slug,
              "invalid-pole-weight",
              `${qTag} 选项 ${opt.label} 偏好权重必须大于 0（当前 ${opt.value}）`
            );
          }
        }
      }
      if (q.options.length < 2) {
        err(slug, "few-options", `${qTag} 选项少于 2 个`);
      }

      const stimKey = q.stimulus?.items?.join(",") ?? "";
      const dedupKey = `${q.dimensionCode}::${q.prompt.trim()}::${stimKey}`;
      if (promptSet.has(dedupKey)) {
        warn(slug, "dup-prompt", `${qTag} 存在重复题干`);
      }
      promptSet.add(dedupKey);

      if (slug === "cognitive") {
        const correctCount = q.options.filter((o) => o.isCorrect).length;
        if (correctCount !== 1) {
          err(
            slug,
            "single-correct",
            `${qTag} 认知客观题必须恰好有 1 个正确答案，当前为 ${correctCount}`
          );
        }
      }
    });

    // 认知 8 维度难度分布核查（每维 2 basic / 4 medium / 2 hard）
    if (slug === "cognitive") {
      for (const dim of test.dimensions) {
        const dimQs = test.questions.filter((q) => q.dimensionCode === dim.code);
        const basic = dimQs.filter((q) => q.difficulty === "basic").length;
        const medium = dimQs.filter((q) => q.difficulty === "medium").length;
        const hard = dimQs.filter((q) => q.difficulty === "hard").length;
        if (basic !== 2 || medium !== 4 || hard !== 2) {
          err(
            slug,
            "difficulty-balance",
            `维度 ${dim.code} 难度分布异常（basic=${basic}, medium=${medium}, hard=${hard}）`
          );
        }
      }
      checks.push("cognitive: 8 维度难度梯度 2/4/2 OK");
    }

    // PSS-10 反向题结构校验（第 4/5/7/8 题为反向计分）
    if (slug === "pss") {
      const reversedIdx = test.questions
        .map((q, i) => (q.reverseScored ? i + 1 : -1))
        .filter((n) => n > 0);
      const expected = [4, 5, 7, 8];
      if (JSON.stringify(reversedIdx) !== JSON.stringify(expected)) {
        err(
          slug,
          "pss-reverse",
          `PSS-10 反向题序号应为 ${expected.join(",")}, 实际 ${reversedIdx.join(",")}`
        );
      } else {
        checks.push("pss: 4/5/7/8 反向计分标记且题干无剧透 OK");
      }
    }

    // Big Five (IPIP-50) 五维度均衡与正反向题核查（每维 10 题，正反均备）
    if (slug === "bigfive") {
      const expectedDims = ["O", "C", "E", "A", "N"];
      let bigFiveOk = true;
      for (const code of expectedDims) {
        const dimQs = test.questions.filter((q) => q.dimensionCode === code);
        const revCount = dimQs.filter((q) => q.reverseScored).length;
        const posCount = dimQs.length - revCount;
        if (dimQs.length !== 10 || revCount === 0 || posCount === 0) {
          bigFiveOk = false;
          err(
            slug,
            "bigfive-balance",
            `Big Five 维度 ${code} 题量/正反向均衡异常（共 ${dimQs.length} 题，正向 ${posCount}，反向 ${revCount}）`
          );
        }
      }
      if (bigFiveOk) {
        checks.push("bigfive: IPIP-50 五维度各 10 题（正反向均衡且无剧透）OK");
      }
    }

    // MBTI 双极映射完整性汇总标记
    if (slug === "mbti") {
      const mbtiPoleErr = errors.some(
        (e) =>
          e.test === "mbti" &&
          (e.code === "invalid-pole" || e.code === "invalid-pole-weight")
      );
      if (!mbtiPoleErr) {
        checks.push(`mbti: ${test.questions.length} 题双极 pole 与权重映射 OK`);
      }
    }

    // 1000 种子洗牌位置均衡性抽检（仅针对可洗牌 4 选项题）
    const sampleQ = test.questions.find(
      (q) =>
        (q.questionType === "cognitive_mcq" ||
          q.questionType === "situational_choice") &&
        q.options.length === 4
    );
    if (sampleQ) {
      const targetIdx = Math.max(
        0,
        sampleQ.options.findIndex((o) => o.isCorrect)
      );
      const opts = sampleQ.options.map((o, i) => ({
        id: `opt_${i}`,
        label: o.label,
        text: o.text,
        sortOrder: i + 1,
      }));
      const targetId = opts[targetIdx].id;
      const posCounts = [0, 0, 0, 0];
      const TRIALS = 1000;
      for (let i = 0; i < TRIALS; i++) {
        const shuffled = deterministicShuffleOptions(
          opts,
          `lint_seed_${i}`,
          `${slug}_q1`,
          sampleQ.questionType
        );
        const pos = shuffled.findIndex((o) => o.id === targetId);
        if (pos >= 0 && pos < 4) posCounts[pos] += 1;
      }
      const outOfRange = posCounts.some((c) => c < 180 || c > 320);
      if (outOfRange) {
        err(
          slug,
          "shuffle-balance",
          `确定性洗牌 1000 种子位置分布失衡：${posCounts.join("/")}`
        );
      } else {
        checks.push(
          `${slug}: 确定性选项洗牌 1000 种子位置均衡 (${posCounts.join("/")}) OK`
        );
      }
    }
  }

  console.log("=== MindScope 题库静态质量门禁（lint:bank）===");
  console.log(`测评套数：${SEED_TESTS.length} 套 | 总题量：${totalQuestions} 题`);
  for (const c of checks) {
    console.log(`  [PASS] ${c}`);
  }
  for (const w of warnings) {
    console.warn(`  [WARN] (${w.test}/${w.code}) ${w.message}`);
  }
  for (const e of errors) {
    console.error(`  [ERR ] (${e.test}/${e.code}) ${e.message}`);
  }

  if (errors.length > 0) {
    process.exit(1);
  }
  console.log(`校验通过：0 错误，${warnings.length} 警告。`);
}

runBankLint();
