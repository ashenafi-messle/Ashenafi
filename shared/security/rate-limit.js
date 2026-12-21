const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 30;
const buckets = new Map();

export function checkRateLimit(identifier = "anonymous") {
  const now = Date.now();
  const entry = buckets.get(identifier);
  if (!entry || now > entry.resetAt) {
    buckets.set(identifier, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true };
  }
  if (entry.count >= MAX_REQUESTS) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { allowed: true };
}
