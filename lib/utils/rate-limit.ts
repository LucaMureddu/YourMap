/**
 * Simple in-memory sliding-window rate limiter.
 *
 * Works as a best-effort guard on a single serverless instance.
 * For distributed / production use, replace the store with
 * Upstash Redis (@upstash/ratelimit + @upstash/redis).
 */

interface Entry {
  count: number;
  resetAt: number;
}

const store = new Map<string, Entry>();

const WINDOW_MS = 60 * 1000; // 1 minute

/**
 * @param key      Unique identifier for the caller (e.g. IP address)
 * @param limit    Max requests allowed within the window (default 10)
 * @returns        { allowed, remaining, resetAt }
 */
export function rateLimit(
  key: string,
  limit = 10
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = store.get(key);

  // Expired or first request — start a fresh window
  if (!entry || now > entry.resetAt) {
    const resetAt = now + WINDOW_MS;
    store.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }

  // Within window and over limit
  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  // Within window and under limit
  entry.count++;
  return { allowed: true, remaining: limit - entry.count, resetAt: entry.resetAt };
}
