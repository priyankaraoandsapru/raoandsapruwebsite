// shortcut: in-memory per-instance rate limit, swap for a shared store (Upstash/Redis) on multi-instance or serverless hosting
const hits = new Map<string, number[]>();

/** True when `key` has made more than `max` calls within the last `windowMs`. */
export function rateLimited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

export const clientIp = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
