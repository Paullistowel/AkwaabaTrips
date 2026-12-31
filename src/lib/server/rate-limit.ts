import "server-only";
import { headers } from "next/headers";

/* Simple fixed-window rate limiter (per server instance). Mobile customers often share an address, so limits are generous. */
const hits = new Map<string, { count: number; reset: number }>();
export function rateLimited(key: string, limit = 20, windowMs = 10 * 60_000) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

export async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
