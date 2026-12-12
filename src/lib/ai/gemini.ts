import { conversationIntelligenceSchema, geminiJsonSchema, type ConversationIntelligence } from "./schemas";
import type { z } from "zod";
import { AIProviderError } from "./errors";

const API_ROOT = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 45_000;
const MAX_RETRIES = 2;

interface GeminiResponse { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>; usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; totalTokenCount?: number }; }

function wait(ms: number) { return new Promise((resolve) => setTimeout(resolve, ms)); }

function getApiKey() {
  const value = process.env.GEMINI_API_KEY?.trim();
  if (!value || value === "replace-with-a-local-secret") throw new AIProviderError("MISSING_CONFIGURATION", "Gemini is not configured on the server.");
  return value;
}

export interface StructuredGenerationResult<T> { output: T; usage: { promptTokens?: number; outputTokens?: number; totalTokens?: number }; model: string; }

export async function generateStructured<T>(prompt: string, jsonSchema: object, schema: z.ZodType<T>): Promise<StructuredGenerationResult<T>> {
  const apiKey = getApiKey();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  let lastError: AIProviderError | undefined;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(`${API_ROOT}/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", responseJsonSchema: jsonSchema, temperature: 0.2 } }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const status = response.status;
        const retryable = status === 429 || status >= 500;
        lastError = new AIProviderError(status === 429 ? "RATE_LIMITED" : "UPSTREAM", `Gemini request failed with status ${status}.`, retryable);
        if (retryable && attempt < MAX_RETRIES) { await wait(500 * (attempt + 1)); continue; }
        throw lastError;
      }
      const data = await response.json() as GeminiResponse;
      const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
      if (!text) throw new AIProviderError("INVALID_OUTPUT", "Gemini returned no structured content.");
      let parsed: unknown;
      try { parsed = JSON.parse(text); } catch { throw new AIProviderError("INVALID_OUTPUT", "Gemini returned invalid JSON."); }
      const output = schema.safeParse(parsed);
      if (!output.success) throw new AIProviderError("INVALID_OUTPUT", `Gemini returned JSON that did not match the SEEN schema at ${output.error.issues.map((issue) => issue.path.join(".") || "root").slice(0, 5).join(", ")}.`);
      return { output: output.data, usage: { promptTokens: data.usageMetadata?.promptTokenCount, outputTokens: data.usageMetadata?.candidatesTokenCount, totalTokens: data.usageMetadata?.totalTokenCount }, model };
    } catch (error) {
      if (error instanceof AIProviderError) { lastError = error; if (error.retryable && attempt < MAX_RETRIES) { await wait(500 * (attempt + 1)); continue; } throw error; }
      if (error instanceof DOMException && error.name === "AbortError") { lastError = new AIProviderError("TIMEOUT", "Gemini request timed out.", true); if (attempt < MAX_RETRIES) { await wait(500 * (attempt + 1)); continue; } throw lastError; }
      throw new AIProviderError("UPSTREAM", "Gemini could not be reached.", true);
    } finally { clearTimeout(timeout); }
  }
  throw lastError ?? new AIProviderError("UPSTREAM", "Gemini request failed.");
}

export function generateConversationIntelligence(prompt: string): Promise<StructuredGenerationResult<ConversationIntelligence>> { return generateStructured(prompt, geminiJsonSchema, conversationIntelligenceSchema); }
