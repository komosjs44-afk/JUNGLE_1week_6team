import "server-only";

import {
  consumeAiRateLimit,
  type AiRateLimitResult,
  type RateLimitBucket,
} from "./rate-limit-core";

export type { AiRateLimitResult } from "./rate-limit-core";

interface AiRateLimitOptions {
  now?: number;
  maxRequests?: number;
  windowMs?: number;
}

const DEFAULT_MAX_REQUESTS = 10;
const DEFAULT_WINDOW_MS = 10 * 60 * 1000;

const globalWithAiRateLimit = globalThis as typeof globalThis & {
  __aiRateLimitStore?: Map<string, RateLimitBucket>;
};

const rateLimitStore =
  globalWithAiRateLimit.__aiRateLimitStore ??
  new Map<string, RateLimitBucket>();

globalWithAiRateLimit.__aiRateLimitStore = rateLimitStore;

function positiveInteger(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function checkAiRateLimit(
  userId: string,
  options: AiRateLimitOptions = {},
): AiRateLimitResult {
  const now = options.now ?? Date.now();
  const limit =
    options.maxRequests ??
    positiveInteger(process.env.AI_RATE_LIMIT_MAX, DEFAULT_MAX_REQUESTS);
  const windowMs =
    options.windowMs ??
    positiveInteger(process.env.AI_RATE_LIMIT_WINDOW_MS, DEFAULT_WINDOW_MS);
  return consumeAiRateLimit(rateLimitStore, userId, {
    now,
    maxRequests: limit,
    windowMs,
  });
}
