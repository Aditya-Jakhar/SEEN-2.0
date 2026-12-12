import { chunkMessages } from "./chunking";
import { generateConversationIntelligence } from "./gemini";
import { buildConversationIntelligencePrompt, PROMPT_VERSION } from "./prompts/conversation-intelligence-v1";
import { validateEvidence } from "./validation";
import type { ConversationIntelligence } from "./schemas";
import type { ParsedConversation } from "@/lib/whatsapp/types";
import { analysisCacheKey, getCachedAnalysis, setCachedAnalysis } from "./cache";

export interface AnalysisResult { promptVersion: string; model: string; chunksProcessed: number; usage: { promptTokens: number; outputTokens: number; totalTokens: number }; intelligence: ConversationIntelligence; }

export async function analyzeConversation(parsed: ParsedConversation): Promise<AnalysisResult> {
  const messages = parsed.messages.filter((message) => !message.isSystem);
  const cacheKey = analysisCacheKey(JSON.stringify({ promptVersion: PROMPT_VERSION, model: process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite", messages }));
  const cached = getCachedAnalysis(cacheKey);
  if (cached) return cached;
  const chunks = chunkMessages(messages);
  const merged: ConversationIntelligence = { topics: [], notableIncidents: [], recurringJokes: [], references: [], uncertainties: [], observations: [] };
  const usage = { promptTokens: 0, outputTokens: 0, totalTokens: 0 };
  let model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  for (const chunk of chunks) {
    const result = await generateConversationIntelligence(buildConversationIntelligencePrompt(chunk));
    model = result.model;
    usage.promptTokens += result.usage.promptTokens ?? 0;
    usage.outputTokens += result.usage.outputTokens ?? 0;
    usage.totalTokens += result.usage.totalTokens ?? 0;
    const validated = validateEvidence(result.output, chunk.messages);
    merged.topics.push(...validated.topics);
    merged.notableIncidents.push(...validated.notableIncidents);
    merged.recurringJokes.push(...validated.recurringJokes);
    merged.references.push(...validated.references);
    merged.uncertainties.push(...validated.uncertainties);
    merged.observations.push(...validated.observations);
  }
  const unique = (values: string[]) => [...new Set(values.map((value) => value.trim()).filter(Boolean))];
  const result = { promptVersion: PROMPT_VERSION, model, chunksProcessed: chunks.length, usage, intelligence: { ...merged, topics: unique(merged.topics), notableIncidents: unique(merged.notableIncidents), recurringJokes: unique(merged.recurringJokes), references: unique(merged.references), uncertainties: unique(merged.uncertainties) } };
  setCachedAnalysis(cacheKey, result);
  return result;
}
