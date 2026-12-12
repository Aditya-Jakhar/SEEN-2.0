import { createHash } from "node:crypto";
import type { AnalysisResult } from "./analyze";

const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map<string, { expiresAt: number; result: AnalysisResult }>();

export function analysisCacheKey(input: string): string { return createHash("sha256").update(input).digest("hex"); }

export function getCachedAnalysis(key: string): AnalysisResult | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) { cache.delete(key); return null; }
  return entry.result;
}

export function setCachedAnalysis(key: string, result: AnalysisResult): void {
  cache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, result });
}
