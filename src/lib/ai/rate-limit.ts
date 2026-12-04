// MindScope V2.0 — in-memory sliding-window rate limit (Stage 4).
// Per owner key (user id or guest id), 10 AI-report requests per 60 s.
// This is a single-instance guard; a multi-instance deployment should
// move it to Redis. Exported `__resetForTests` exists only for unit tests.
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;

const buckets = new Map<string, number[]>();

export function checkRateLimit(key: string, now: number = Date.now()): boolean {
  const stamps = (buckets.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (stamps.length >= MAX_REQUESTS) {
    buckets.set(key, stamps);
    return false;
  }
  stamps.push(now);
  buckets.set(key, stamps);
  return true;
}

export function __resetRateLimitsForTests(): void {
  buckets.clear();
}
