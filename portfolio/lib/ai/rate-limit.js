/**
 * Basic in-memory rate-limit layer for local dev / single-instance use.
 * Structured so a persistent store (e.g., Upstash Redis / Vercel KV) can be
 * swapped in for multi-region serverless production deployments.
 */
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;

const buckets = new Map();

export function checkRateLimit(identifier = "anonymous") {
  const now = Date.now();
  const entry = buckets.get(identifier);

  if (!entry || now > entry.resetAt) {
    buckets.set(identifier, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - 1 };
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  entry.count += 1;
  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - entry.count };
}
