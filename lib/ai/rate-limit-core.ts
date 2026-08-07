export interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export interface AiRateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

export interface AiRateLimitOptions {
  now: number;
  maxRequests: number;
  windowMs: number;
}

export function consumeAiRateLimit(
  store: Map<string, RateLimitBucket>,
  userId: string,
  options: AiRateLimitOptions,
): AiRateLimitResult {
  const existing = store.get(userId);

  if (!existing || existing.resetAt <= options.now) {
    const resetAt = options.now + options.windowMs;
    store.set(userId, { count: 1, resetAt });

    return {
      allowed: true,
      limit: options.maxRequests,
      remaining: Math.max(0, options.maxRequests - 1),
      resetAt,
    };
  }

  if (existing.count >= options.maxRequests) {
    return {
      allowed: false,
      limit: options.maxRequests,
      remaining: 0,
      resetAt: existing.resetAt,
    };
  }

  existing.count += 1;

  return {
    allowed: true,
    limit: options.maxRequests,
    remaining: Math.max(0, options.maxRequests - existing.count),
    resetAt: existing.resetAt,
  };
}
