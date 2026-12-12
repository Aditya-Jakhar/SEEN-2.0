export type AIErrorCode = "MISSING_CONFIGURATION" | "TIMEOUT" | "RATE_LIMITED" | "UPSTREAM" | "INVALID_OUTPUT";

export class AIProviderError extends Error {
  constructor(public readonly code: AIErrorCode, message: string, public readonly retryable = false) {
    super(message);
    this.name = "AIProviderError";
  }
}
