/**
 * 进程内滑动窗口速率限制器（默认单用户/访客每 60 秒最多 10 次 AI 重新生成请求）。
 * 单机/Serverless 热实例内生效；多实例高并发部署可替换为 Redis 实现。
 */

const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX_REQUESTS = 10;

const buckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  options?: { now?: number; windowMs?: number; maxRequests?: number }
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = options?.now ?? Date.now();
  const windowMs = options?.windowMs ?? DEFAULT_WINDOW_MS;
  const maxRequests = options?.maxRequests ?? DEFAULT_MAX_REQUESTS;

  const active = (buckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (active.length >= maxRequests) {
    buckets.set(key, active);
    const oldest = active[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  active.push(now);
  buckets.set(key, active);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    retryAfterSec: 0,
  };
}

export function __resetRateLimitsForTests(): void {
  buckets.clear();
}
