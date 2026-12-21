import type { Env } from './types.ts';

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_MAX_REQUESTS = 5;
const MAX_TRACKED_KEYS = 5_000;

interface Bucket {
  timestamps: number[];
}

/**
 * In-memory per-isolate sliding-window rate limiter.
 * Provides best-effort protection per Worker isolate. For global multi-PoP enforcement,
 * bind Cloudflare's native Rate Limiting binding (`env.RATE_LIMITER`) or configure a WAF rule.
 */
export class InMemoryRateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(maxRequests: number = DEFAULT_MAX_REQUESTS, windowMs: number = DEFAULT_WINDOW_MS) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  check(key: string, nowMs: number = Date.now()): RateLimitResult {
    this.pruneIfNeeded(nowMs);

    const cutoff = nowMs - this.windowMs;
    const existing = this.buckets.get(key);
    const activeTimestamps = existing
      ? existing.timestamps.filter((ts) => ts > cutoff)
      : [];

    if (activeTimestamps.length >= this.maxRequests) {
      const oldest = activeTimestamps[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + this.windowMs - nowMs) / 1000));
      this.buckets.set(key, { timestamps: activeTimestamps });
      return { allowed: false, retryAfterSeconds };
    }

    activeTimestamps.push(nowMs);
    this.buckets.set(key, { timestamps: activeTimestamps });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  reset(): void {
    this.buckets.clear();
  }

  private pruneIfNeeded(nowMs: number): void {
    if (this.buckets.size < MAX_TRACKED_KEYS) {
      return;
    }

    const cutoff = nowMs - this.windowMs;
    for (const [key, bucket] of this.buckets.entries()) {
      const latest = bucket.timestamps[bucket.timestamps.length - 1];
      if (!latest || latest <= cutoff) {
        this.buckets.delete(key);
      }
    }

    // Hard cap safeguard if still oversized under a distributed flood.
    if (this.buckets.size >= MAX_TRACKED_KEYS) {
      const excess = this.buckets.size - MAX_TRACKED_KEYS + 1;
      let removed = 0;
      for (const key of this.buckets.keys()) {
        this.buckets.delete(key);
        removed += 1;
        if (removed >= excess) break;
      }
    }
  }
}

export const defaultRateLimiter = new InMemoryRateLimiter();

export function getClientIpKey(request: Request): string {
  const cfIp = request.headers.get('CF-Connecting-IP')?.trim();
  if (cfIp) return `ip:${cfIp}`;

  const forwarded = request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim();
  if (forwarded) return `ip:${forwarded}`;

  return 'ip:unknown';
}

export async function checkRateLimit(
  request: Request,
  env: Pick<Env, 'RATE_LIMITER'>,
  fallbackLimiter: InMemoryRateLimiter = defaultRateLimiter,
): Promise<RateLimitResult> {
  const key = getClientIpKey(request);

  if (env.RATE_LIMITER) {
    try {
      const result = await env.RATE_LIMITER.limit({ key });
      if (!result.success) {
        return { allowed: false, retryAfterSeconds: 60 };
      }
    } catch {
      // Fall through to in-memory limiter if the binding encounters a transient failure.
    }
  }

  return fallbackLimiter.check(key);
}
