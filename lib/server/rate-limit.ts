export interface RateLimitCheckResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  consume(
    key: string,
    limit: number,
    windowMs: number,
    nowMs?: number,
  ): RateLimitCheckResult;
  reset(): void;
}

const MAX_TRACKED_BUCKETS = 5_000;

/**
 * In-memory sliding-window rate limiter untuk environment single-node / dev / testing.
 * Membersihkan bucket kosong/kedaluwarsa secara berkala untuk mencegah pertumbuhan memori tak terbatas.
 */
class MemorySlidingWindowRateLimiter implements RateLimiter {
  private buckets = new Map<string, { timestamps: number[]; windowMs: number }>();

  private pruneExpired(nowMs: number): void {
    for (const [bucketKey, entry] of this.buckets.entries()) {
      const cutoff = nowMs - entry.windowMs;
      const alive = entry.timestamps.filter((ts) => ts > cutoff);
      if (alive.length === 0) {
        this.buckets.delete(bucketKey);
      } else if (alive.length !== entry.timestamps.length) {
        this.buckets.set(bucketKey, { timestamps: alive, windowMs: entry.windowMs });
      }
    }
  }

  consume(
    key: string,
    limit: number,
    windowMs: number,
    nowMs = Date.now(),
  ): RateLimitCheckResult {
    if (this.buckets.size > MAX_TRACKED_BUCKETS) {
      this.pruneExpired(nowMs);
    }

    const cutoff = nowMs - windowMs;
    const existing = this.buckets.get(key)?.timestamps ?? [];
    const active = existing.filter((ts) => ts > cutoff);

    if (active.length >= limit) {
      const oldestActive = active[0] ?? nowMs;
      const retryAfterMs = Math.max(1000, oldestActive + windowMs - nowMs);
      this.buckets.set(key, { timestamps: active, windowMs });
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
      };
    }

    active.push(nowMs);
    this.buckets.set(key, { timestamps: active, windowMs });

    return {
      allowed: true,
      remaining: Math.max(0, limit - active.length),
      retryAfterSeconds: 0,
    };
  }

  reset(): void {
    this.buckets.clear();
  }
}

const globalForRateLimiter = globalThis as unknown as {
  __kgsRateLimiter?: RateLimiter;
};

export const serverRateLimiter: RateLimiter =
  globalForRateLimiter.__kgsRateLimiter ??
  new MemorySlidingWindowRateLimiter();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimiter.__kgsRateLimiter = serverRateLimiter;
}

export const RATE_LIMIT_QUOTAS = {
  authLogin: { limit: 10, windowMs: 15 * 60 * 1000 },
  authRegister: { limit: 5, windowMs: 60 * 60 * 1000 },
  questSubmit: { limit: 30, windowMs: 60 * 1000 },
  questDraft: { limit: 60, windowMs: 60 * 1000 },
  guestMerge: { limit: 20, windowMs: 15 * 60 * 1000 },
  adminMutation: { limit: 120, windowMs: 60 * 1000 },
} as const;
