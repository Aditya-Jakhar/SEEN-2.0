import type { D1DatabaseLike, R2BucketLike, SeenBindings } from "./types";

function objectBinding<T>(value: unknown): T | undefined {
  return value && typeof value === "object" ? value as T : undefined;
}

export function getSeenBindings(): SeenBindings {
  const runtimeEnv = process.env as unknown as Record<string, unknown>;
  return {
    DB: objectBinding<D1DatabaseLike>(runtimeEnv.DB),
    UPLOADS: objectBinding<R2BucketLike>(runtimeEnv.UPLOADS),
  };
}

export function hasDurableBindings(): boolean {
  const { DB, UPLOADS } = getSeenBindings();
  return Boolean(DB && UPLOADS);
}

export function requireDurableBindings(): Required<SeenBindings> {
  const bindings = getSeenBindings();
  if (!bindings.DB || !bindings.UPLOADS) throw new Error("Durable storage is not configured.");
  return bindings as Required<SeenBindings>;
}
