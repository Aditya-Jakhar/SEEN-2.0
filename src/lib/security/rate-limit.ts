const windows = new Map<string, { startedAt: number; count: number }>();
const WINDOW_MS = 60_000;

export function rateLimitKey(request: Request): string {
  return request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
}

export function checkRateLimit(request: Request, bucket: string, limit: number) {
  const key = `${bucket}:${rateLimitKey(request)}`;
  const now = Date.now();
  const current = windows.get(key);
  if (!current || now - current.startedAt >= WINDOW_MS) { windows.set(key, { startedAt: now, count: 1 }); return { allowed: true, retryAfter: 0 }; }
  current.count += 1;
  if (current.count <= limit) return { allowed: true, retryAfter: 0 };
  return { allowed: false, retryAfter: Math.ceil((WINDOW_MS - (now - current.startedAt)) / 1000) };
}
