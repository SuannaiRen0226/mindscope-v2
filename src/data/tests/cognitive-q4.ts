import type { SeedQuestion } from "./types";

/**
 * MindScope v2.2.1 认知能力扩充题库（+16 题，与 q1/q2/q3 合并后总计 80 题）。
 * 严格保持 8 大维度均衡：每维 +1 medium / +1 hard，合计每维 10 题（2/5/3）。
 */
export const cognitiveQuestionsPart4: SeedQuestion[] = [
  // logical (+2: 1 medium, 1 hard)
  {
    dimensionCode: "logical",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "medium",
    prompt: "某科研团队有如下立项规则：“如果项目包含野外采样，那么必须配备卫星通信设备。”以下哪种情况违反了该规则？",
    theoreticalNote: "条件命题 P → Q 的唯一反例识别（P ∧ ¬Q）。",
    explanation:
      "“如果 P 那么 Q”仅在前提 P 为真且结论 Q 为假时被违反，即包含了野外采样却未配备卫星通信设备（A 项）。不包含野外采样时无论是否配备均不违反规则。",
    options: [
      { label: "A", text: "包含野外采样且未配备卫星通信设备", value: 1, isCorrect: true },
      { label: "B", text: "不包含野外采样且未配备卫星通信设备", value: 0, isCorrect: false },
      { label: "C", text: "不包含野外采样但配备了卫星通信设备", value: 0, isCorrect: false },
      { label: "D", text: "包含野外采样且配备了两套卫星通信设备", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "logical",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "hard",
    prompt: "甲、乙、丙三人中只有一人去过实验室，已知以下三句陈述中**只有一句为真**：甲说“我没去过”，乙说“我也没去过”，丙说“乙去过”。究竟是谁去过实验室？",
    theoreticalNote: "矛盾关系真假话定位推理（排中律）。",
    explanation:
      "乙（乙没去）与丙（乙去过）互相矛盾，故一真一假必在乙丙之间。既然三句中只有一句为真，那么甲的话必为假——由此推知甲去过实验室（此时乙说真话，丙说假话，完全自洽）。",
    options: [
      { label: "A", text: "甲", value: 1, isCorrect: true },
      { label: "B", text: "乙", value: 0, isCorrect: false },
      { label: "C", text: "丙", value: 0, isCorrect: false },
      { label: "D", text: "条件不足，无法确定", value: 0, isCorrect: false },
    ],
  },

  // abstract (+2: 2 matrix_3x3 SVG)
  {
    dimensionCode: "abstract",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "medium",
    prompt: "观察下方 3×3 图形矩阵的行列及拉丁方变换规律，选出最适合填入空缺处（？）的图形。",
    stimulus: {
      kind: "matrix_3x3",
      caption: "每行固定数量、每列固定填充、三种形状遵循拉丁方分布",
      cells: [
        { shape: "circle", fill: "outline", count: 1, size: "sm" },
        { shape: "triangle", fill: "striped", count: 1, size: "sm" },
        { shape: "square", fill: "solid", count: 1, size: "sm" },
        { shape: "triangle", fill: "outline", count: 2, size: "sm" },
        { shape: "square", fill: "striped", count: 2, size: "sm" },
        { shape: "circle", fill: "solid", count: 2, size: "sm" },
        { shape: "square", fill: "outline", count: 3, size: "sm" },
        { shape: "circle", fill: "striped", count: 3, size: "sm" },
        { shape: "blank" },
      ],
      optionVisuals: {
        A: { shape: "triangle", fill: "solid", count: 3, size: "sm" },
        B: { shape: "square", fill: "solid", count: 3, size: "sm" },
        C: { shape: "triangle", fill: "striped", count: 3, size: "sm" },
        D: { shape: "triangle", fill: "solid", count: 2, size: "sm" },
      },
    },
    theoreticalNote: "三属性耦合矩阵推理（行个数 × 列填充 × 形状拉丁方）。",
    explanation:
      "第 3 行元素个数均为 3，第 3 列填充样式均为实心（solid），且第 3 行前两格分别是正方形与圆形，故第 3 格缺失形状为三角形——即 3 个实心三角形（A 项）。",
    options: [
      { label: "A", text: "3 个实心三角形", value: 1, isCorrect: true },
      { label: "B", text: "3 个实心正方形", value: 0, isCorrect: false },
      { label: "C", text: "3 个斜纹三角形", value: 0, isCorrect: false },
      { label: "D", text: "2 个实心三角形", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "abstract",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "hard",
    prompt: "观察下方 3×3 三角形矩阵在填充样式、顶点旋转朝向及元素数量三方面的联动规则，推断右下角缺失格（？）应为哪一项。",
    stimulus: {
      kind: "matrix_3x3",
      caption: "综合考察填充方式、顺时针朝向（↑/→/↓）与个数三维度协同规律",
      cells: [
        { shape: "triangle", fill: "outline", count: 1, rotation: 0, size: "sm" },
        { shape: "triangle", fill: "outline", count: 2, rotation: 90, size: "sm" },
        { shape: "triangle", fill: "outline", count: 3, rotation: 180, size: "sm" },
        { shape: "triangle", fill: "striped", count: 2, rotation: 0, size: "sm" },
        { shape: "triangle", fill: "striped", count: 3, rotation: 90, size: "sm" },
        { shape: "triangle", fill: "striped", count: 1, rotation: 180, size: "sm" },
        { shape: "triangle", fill: "solid", count: 3, rotation: 0, size: "sm" },
        { shape: "triangle", fill: "solid", count: 1, rotation: 90, size: "sm" },
        { shape: "blank" },
      ],
      optionVisuals: {
        A: { shape: "triangle", fill: "solid", count: 2, rotation: 180, size: "sm" },
        B: { shape: "triangle", fill: "solid", count: 2, rotation: 90, size: "sm" },
        C: { shape: "triangle", fill: "striped", count: 2, rotation: 180, size: "sm" },
        D: { shape: "triangle", fill: "solid", count: 3, rotation: 180, size: "sm" },
      },
    },
    theoreticalNote: "高负荷三维叠加变换矩阵（填充 × 旋转朝向 × 拉丁方数量）。",
    explanation:
      "第 3 行全部为实心样式（solid）；第 3 列旋转角度统一为 180°（顶点朝下）；每行/每列元素个数均出现 1、2、3 各一次，第 3 行已出现 3 和 1，因此缺失格为 2 个顶点朝下的实心三角形（A 项）。",
    options: [
      { label: "A", text: "2 个朝下实心三角形", value: 1, isCorrect: true },
      { label: "B", text: "2 个朝右实心三角形", value: 0, isCorrect: false },
      { label: "C", text: "2 个朝下斜纹三角形", value: 0, isCorrect: false },
      { label: "D", text: "3 个朝下实心三角形", value: 0, isCorrect: false },
    ],
  },

  // numerical (+2: 1 medium, 1 hard)
  {
    dimensionCode: "numerical",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "medium",
    prompt: "观察下列数字的递增规律，选出括号中应填入的数字：5，12，21，32，45，（ ？ ）",
    theoreticalNote: "二阶等差递推数列归纳。",
    explanation:
      "计算相邻两项之差依次为 7、9、11、13（公差为 2 的奇数递增），因此下一个差值为 15，空缺处应为 45 + 15 = 60。",
    options: [
      { label: "A", text: "60", value: 1, isCorrect: true },
      { label: "B", text: "58", value: 0, isCorrect: false },
      { label: "C", text: "61", value: 0, isCorrect: false },
      { label: "D", text: "62", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "numerical",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "hard",
    prompt: "观察数列变化规则，找出问号处的数字：1，2，4，7，13，24，44，（ ？ ）",
    theoreticalNote: "三阶递推（Tribonacci 前三项之和）模式提取。",
    explanation:
      "从第 4 项起每一项均等于前连续三项之和：1+2+4=7，2+4+7=13，4+7+13=24，7+13+24=44。依此规则下一项为 13 + 24 + 44 = 81。",
    options: [
      { label: "A", text: "81", value: 1, isCorrect: true },
      { label: "B", text: "79", value: 0, isCorrect: false },
      { label: "C", text: "84", value: 0, isCorrect: false },
      { label: "D", text: "88", value: 0, isCorrect: false },
    ],
  },

  // verbal (+2: 1 medium, 1 hard)
  {
    dimensionCode: "verbal",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "medium",
    prompt: "某市调查显示：常吃深夜烧烤摊的市民，其平均入睡时间显著晚于不吃的人群。研究者据此认为“吃烧烤推迟了夜间入睡”。下列哪项如果为真，最能削弱该因果推论？",
    theoreticalNote: "因果倒置论证削弱识别。",
    explanation:
      "如果本来就习惯熬夜加班或晚睡的人才会深夜外出找夜宵吃，那么“晚睡”才是去吃烧烤的原因而非相反（因果倒置，A 项）。其余选项仅描述调料、营业时间或整体睡眠趋势，未驳斥因果方向。",
    options: [
      { label: "A", text: "原本就习惯熬夜工作或晚睡的人，深夜饿了才更容易去买夜宵烧烤", value: 1, isCorrect: true },
      { label: "B", text: "烧烤中部分肉类含有较多油脂与孜然调料", value: 0, isCorrect: false },
      { label: "C", text: "多数夜宵摊夏季会营业至凌晨两点左右", value: 0, isCorrect: false },
      { label: "D", text: "近五年来该市成年人总体平均睡眠时长逐年略降", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "verbal",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "hard",
    prompt: "下列哪一组词语在语义关系上与“精雕细琢：粗制滥造”最为一致？",
    theoreticalNote: "精密语义反义对偶关系类比。",
    explanation:
      "“精雕细琢”与“粗制滥造”构成工整反义词对（严谨打磨 vs 敷衍粗糙）；A 项“深入浅出”与“晦涩难懂”同为严格反义对照（清晰易懂 vs 艰涩难明），而 B、C、D 三组均为近义关系。",
    options: [
      { label: "A", text: "深入浅出：晦涩难懂", value: 1, isCorrect: true },
      { label: "B", text: "瞻前顾后：优柔寡断", value: 0, isCorrect: false },
      { label: "C", text: "见微知著：一叶知秋", value: 0, isCorrect: false },
      { label: "D", text: "循序渐进：按部就班", value: 0, isCorrect: false },
    ],
  },

  // spatial (+2: 2 rotation_2d chiral SVG)
  {
    dimensionCode: "spatial",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "medium",
    prompt: "请将上方的标准 P 形目标模板在平面内**逆时针旋转 90°**（不发生左右翻面镜像），旋转后的正确图形是哪一项？",
    stimulus: {
      kind: "rotation_2d",
      caption: "平面内逆时针旋转 90°（等价于顺时针旋转 270°，保持非镜像手性）",
      targetShape: "P",
      targetRotation: 0,
      targetMirrored: false,
      optionVisuals: {
        A: { shape: "P", rotation: 270, mirrored: false },
        B: { shape: "P", rotation: 90, mirrored: false },
        C: { shape: "P", rotation: 270, mirrored: true },
        D: { shape: "P", rotation: 180, mirrored: true },
      },
    },
    theoreticalNote: "平面逆时针刚性旋转（保持 P 形环手性方位）心智表征。",
    explanation:
      "标准 P 形绕中心逆时针旋转 90° 后，原顶部转至左侧，竖杆躺平在下方且半圆环朝上朝左隆起（等效顺时针 270°、非镜像，即 A 项）。B 项为顺时针 90°，C/D 项错误引入了镜像翻转。",
    options: [
      { label: "A", text: "图 A（非镜像逆时针旋转 90°）", value: 1, isCorrect: true },
      { label: "B", text: "图 B（误转成顺时针 90°）", value: 0, isCorrect: false },
      { label: "C", text: "图 C（手性被镜像翻转）", value: 0, isCorrect: false },
      { label: "D", text: "图 D（180° 倒置且镜像）", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "spatial",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "hard",
    prompt: "上方参考目标是一个**已经左右镜像翻转**的反 L 形图案。请在此状态下将其**逆时针旋转 90°**（不再翻面），得到的图形是哪一项？",
    stimulus: {
      kind: "rotation_2d",
      caption: "基准图案横钩向左（已处于镜像手性状态），请逆时针旋转 90°",
      targetShape: "L",
      targetRotation: 0,
      targetMirrored: true,
      optionVisuals: {
        A: { shape: "L", rotation: 270, mirrored: true },
        B: { shape: "L", rotation: 90, mirrored: true },
        C: { shape: "L", rotation: 270, mirrored: false },
        D: { shape: "L", rotation: 180, mirrored: false },
      },
    },
    theoreticalNote: "非常规镜像基线叠加逆时针角度心智旋转。",
    explanation:
      "基准已是镜像 L（底部横钩朝左），逆时针旋转 90°（即顺时针 270°）同时保持 mirrored: true 不变时，原底部横钩转至右侧朝上，白圆点随之位于右上侧（A 项）。B 项旋转方向相反，C/D 项丢失了镜像手性。",
    options: [
      { label: "A", text: "图 A（保持镜像并逆时针旋转 90°）", value: 1, isCorrect: true },
      { label: "B", text: "图 B（旋转方向颠倒）", value: 0, isCorrect: false },
      { label: "C", text: "图 C（恢复成非镜像正 L 手性）", value: 0, isCorrect: false },
      { label: "D", text: "图 D（非镜像且 180° 旋转）", value: 0, isCorrect: false },
    ],
  },

  // working_memory (+2: 2 memory_sequence 倒计时交互)
  {
    dimensionCode: "working_memory",
    questionType: "memory_sequence",
    assessmentMode: "objective_task",
    difficulty: "medium",
    timeLimitSec: 6,
    prompt: "请记住上方限时展示的 6 个数字（6 秒后隐藏）。隐藏后，请筛选出其中的**所有偶数**，按它们**原本从左到右出现的顺序**选出。",
    stimulus: {
      kind: "memory_sequence",
      caption: "视觉选择性保持与偶数序列提取任务（6 秒后隐藏）",
      items: ["9", "2", "6", "5", "4", "7"],
      displayMs: 6000,
    },
    theoreticalNote: "工作记忆选择性抑制奇数与目标项保序更新。",
    explanation:
      "原序列为 9 - 2 - 6 - 5 - 4 - 7，其中的偶数依次为 2、6、4（按原出现顺序即为 2 - 6 - 4）。",
    options: [
      { label: "A", text: "2 - 6 - 4", value: 1, isCorrect: true },
      { label: "B", text: "4 - 6 - 2", value: 0, isCorrect: false },
      { label: "C", text: "2 - 4 - 6", value: 0, isCorrect: false },
      { label: "D", text: "2 - 6 - 5", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "working_memory",
    questionType: "memory_sequence",
    assessmentMode: "objective_task",
    difficulty: "hard",
    timeLimitSec: 7,
    prompt: "请记住上方展示的 6 位字母与数字混合序列（7 秒后隐藏）。隐藏后，请**先按原本顺序写出所有数字，再按倒序（从右到左）写出所有字母**。",
    stimulus: {
      kind: "memory_sequence",
      caption: "双通道跨类重编码记忆负荷任务（7 秒后隐藏）",
      items: ["B", "7", "E", "3", "A", "9"],
      displayMs: 7000,
    },
    theoreticalNote: "中央执行双规则重排任务（数字正序提炼 + 字母逆序输出）。",
    explanation:
      "原混合序列包含数字（正序为 7、3、9）与字母（正序为 B、E、A，逆序即 A、E、B），合并结果为 7 - 3 - 9 - A - E - B。",
    options: [
      { label: "A", text: "7 - 3 - 9 - A - E - B", value: 1, isCorrect: true },
      { label: "B", text: "7 - 3 - 9 - B - E - A", value: 0, isCorrect: false },
      { label: "C", text: "9 - 3 - 7 - A - E - B", value: 0, isCorrect: false },
      { label: "D", text: "3 - 7 - 9 - A - E - B", value: 0, isCorrect: false },
    ],
  },

  // pattern (+2: 1 medium, 1 hard)
  {
    dimensionCode: "pattern",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "medium",
    prompt: "某密码表规定：将每个英文字母在字母表（A=1, B=2, ..., Z=26）中的顺序位置统一向后推移 3 位生成密文。按照此规则，单词 CODE 编码后的结果是：",
    theoreticalNote: "凯撒等距偏移符号编码模式识别。",
    explanation:
      "C(3)+3=F(6)，O(15)+3=R(18)，D(4)+3=G(7)，E(5)+3=H(8)，故密文为 FRGH。",
    options: [
      { label: "A", text: "FRGH", value: 1, isCorrect: true },
      { label: "B", text: "FRGI", value: 0, isCorrect: false },
      { label: "C", text: "EQGH", value: 0, isCorrect: false },
      { label: "D", text: "FSHH", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "pattern",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "hard",
    prompt: "观察以下几何符号等价变换规则：△ + △ = 10；△ + □ = 12；□ × ☆ = 21。请问“☆ + △ − □”的结果等于多少？",
    theoreticalNote: "多符号联立替换求解与四则复合计算。",
    explanation:
      "由 △+△=10 得 △=5；代入 △+□=12 得 □=7；由 □×☆=21 得 ☆=3。最终计算 ☆+△−□ = 3 + 5 − 7 = 1。",
    options: [
      { label: "A", text: "1", value: 1, isCorrect: true },
      { label: "B", text: "3", value: 0, isCorrect: false },
      { label: "C", text: "5", value: 0, isCorrect: false },
      { label: "D", text: "-1", value: 0, isCorrect: false },
    ],
  },

  // problem_solving (+2: 1 medium, 1 hard)
  {
    dimensionCode: "problem_solving",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "medium",
    prompt: "一台双面烤槽面板一次最多同时烤 2 片面包，每片面包需要正面烤 1 分钟、反面烤 1 分钟（中途随时可翻面）。现在要将 3 片面包的两面全部烤熟，最少需要多少分钟？",
    theoreticalNote: "并行槽位利用率最大化调度（经典煎饼/烤面包调度）。",
    explanation:
      "第 1 分钟烤第 1、2 片正面；第 2 分钟烤第 1 片反面与第 3 片正面；第 3 分钟烤第 2、3 片反面——共需 3 分钟使三片双面皆熟。",
    options: [
      { label: "A", text: "3 分钟", value: 1, isCorrect: true },
      { label: "B", text: "4 分钟", value: 0, isCorrect: false },
      { label: "C", text: "5 分钟", value: 0, isCorrect: false },
      { label: "D", text: "6 分钟", value: 0, isCorrect: false },
    ],
  },
  {
    dimensionCode: "problem_solving",
    questionType: "cognitive_mcq",
    assessmentMode: "objective_task",
    difficulty: "hard",
    prompt: "甲、乙、丙、丁四人夜间需走过同一座独木桥，每次最多同时通过两人且必须共用仅有的一盏手电筒（同行速度以较慢者为准）。四位单独过桥分别耗时 1 分钟、2 分钟、5 分钟、10 分钟。四人全部安全抵达对岸的最少总耗时是几分钟？",
    theoreticalNote: "多阶段瓶颈配对与最慢同渡优化调度。",
    explanation:
      "最优策略是让最慢两人同时合并过桥：甲(1)和乙(2)先过(2分) → 甲(1)送回手电(1分) → 丙(5)和丁(10)合走(10分) → 乙(2)送回手电(2分) → 甲(1)和乙(2)同过(2分)。总计 2+1+10+2+2 = 17 分钟（若全用甲带队则需 19 分钟）。",
    options: [
      { label: "A", text: "17 分钟", value: 1, isCorrect: true },
      { label: "B", text: "19 分钟", value: 0, isCorrect: false },
      { label: "C", text: "15 分钟", value: 0, isCorrect: false },
      { label: "D", text: "18 分钟", value: 0, isCorrect: false },
    ],
  },
];
