export interface D1DatabaseLike {
  prepare(query: string): { bind(...values: unknown[]): { run(): Promise<unknown>; first<T>(): Promise<T | null>; all<T>(): Promise<{ results: T[] }> } };
}

export interface R2BucketLike {
  put(key: string, value: string | ArrayBuffer | ReadableStream, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  delete(key: string | string[]): Promise<void>;
}

export interface SeenBindings {
  DB?: D1DatabaseLike;
  UPLOADS?: R2BucketLike;
}
