import "server-only";

// Small in-memory limiter for login attempts (per process). Good enough for a
// single server; use a shared store (e.g. Redis) if you run several instances.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

const store = globalThis as unknown as { mahallyAttempts?: Map<string, number[]> };
const attempts = (store.mahallyAttempts ??= new Map());

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((t: number) => now - t < WINDOW_MS);
  attempts.set(key, recent);
  return recent.length >= MAX_ATTEMPTS;
}

export function recordFailure(key: string) {
  const list = attempts.get(key) ?? [];
  list.push(Date.now());
  attempts.set(key, list);
}

export function clearFailures(key: string) {
  attempts.delete(key);
}
