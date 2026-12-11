/**
 * 确定性种子洗牌引擎（纯 TypeScript，零外部依赖）。
 * 契约：seed = fnv1a(sessionId + questionId)，使用 xorshift32 驱动 Fisher-Yates。
 * 计分永远按稳定 option.id 计算，绝不依赖前端展示位置，从根源消除选项位置偏差。
 */

export function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function xorshift32(seed: number): () => number {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
}

export function hashSessionQuestion(
  sessionId: string,
  questionId: string
): number {
  return fnv1a(`${sessionId}:${questionId}`);
}

export function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const rand = xorshift32(seed);
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 判断某道题目是否允许打乱选项顺序：
 * - 客观选择题、情境判断（SJT）、MBTI 偏好题：允许洗牌以消除位置偏差
 * - Likert 1–5 有序量表与 PHQ-9/GAD-7/PSS-10 频率量表：必须维持自然递增语序
 */
export function shouldShuffleOptions(questionType: string): boolean {
  return (
    questionType === "cognitive_mcq" ||
    questionType === "memory_sequence" ||
    questionType === "situational_choice"
  );
}

const DISPLAY_LABELS = ["A", "B", "C", "D", "E", "F"];

export interface ShuffleableOption {
  id: string;
  label: string;
  text: string;
  sortOrder: number;
}

export interface ShuffledOptionItem extends ShuffleableOption {
  /** 洗牌前的原始标签（用于匹配 stimulus.optionVisuals 中的视觉键） */
  originalLabel: string;
}

export function deterministicShuffleOptions<T extends ShuffleableOption>(
  options: readonly T[],
  sessionId: string,
  questionId: string,
  questionType: string
): Array<T & { originalLabel: string }> {
  if (!shouldShuffleOptions(questionType) || options.length <= 1) {
    return options.map((o) => ({ ...o, originalLabel: o.label }));
  }

  const shuffled = shuffleWithSeed(
    options,
    hashSessionQuestion(sessionId, questionId)
  );

  return shuffled.map((opt, idx) => ({
    ...opt,
    originalLabel: opt.label,
    label: DISPLAY_LABELS[idx] ?? opt.label,
  }));
}
