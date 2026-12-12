import { z } from "zod";
import { generateStructured } from "./gemini";
import { askJsonSchema, askPromptVersion, buildAskPrompt } from "./prompts/ask-v1";
import type { ParsedConversation, WhatsAppMessage } from "@/lib/whatsapp/types";

const askSchema = z.object({ answer: z.string().min(1).max(2400), citations: z.array(z.object({ messageId: z.string(), reason: z.string().min(1).max(300) })).max(12), uncertainty: z.string().max(600) });

function retrieve(question: string, messages: WhatsAppMessage[]): WhatsAppMessage[] {
  const terms = new Set(question.toLowerCase().split(/[^a-z0-9]+/).filter((term) => term.length > 2));
  return messages.map((message) => ({ message, score: [...terms].reduce((score, term) => score + (message.text.toLowerCase().includes(term) ? 1 : 0), 0) })).sort((a, b) => b.score - a.score || a.message.ordinal - b.message.ordinal).slice(0, 40).map((item) => item.message);
}

export async function answerQuestion(parsed: ParsedConversation, question: string) {
  const trimmed = question.trim();
  if (!trimmed || trimmed.length > 500) throw new Error("Ask AI questions must be between 1 and 500 characters.");
  const messages = retrieve(trimmed, parsed.messages.filter((message) => !message.isSystem));
  const result = await generateStructured(buildAskPrompt(trimmed, messages), askJsonSchema, askSchema);
  const validIds = new Set(messages.map((message) => message.id));
  return { promptVersion: askPromptVersion, model: result.model, answer: result.output.answer, citations: result.output.citations.filter((citation) => validIds.has(citation.messageId)), uncertainty: result.output.uncertainty, retrievedMessageCount: messages.length };
}
