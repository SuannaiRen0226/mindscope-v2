// MindScope V2.0 — pure admin helpers (Stage 5). Zero Next.js / DB
// imports so unit tests can import them directly; lib/admin.ts
// re-exports them for the server code.

/** Next patch version code: v2.0.1 -> v2.0.2 (draft clones never reuse a code). */
export function nextVersionCode(code: string): string {
  const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(code.trim());
  if (!m) return `${code}-clone-1`;
  return `v${m[1]}.${m[2]}.${Number(m[3]) + 1}`;
}

/**
 * CSRF check for state-changing admin API calls. Browsers always send an
 * Origin header on POST/PATCH/DELETE; a request whose Origin is present
 * but does not match this app's origin is rejected.
 */
export function checkCsrf(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const o = new URL(origin);
    const host = request.headers.get("host");
    const allowed = process.env.NEXTAUTH_URL ? new URL(process.env.NEXTAUTH_URL).origin : null;
    return o.origin === allowed || (host !== null && o.host === host);
  } catch {
    return false;
  }
}
