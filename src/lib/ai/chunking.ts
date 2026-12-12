import type { WhatsAppMessage } from "@/lib/whatsapp/types";

export interface MessageChunk { index: number; messages: WhatsAppMessage[]; }

const MAX_MESSAGES_PER_CHUNK = 40;
const OVERLAP_MESSAGES = 4;

export function chunkMessages(messages: WhatsAppMessage[]): MessageChunk[] {
  const chunks: MessageChunk[] = [];
  if (messages.length === 0) return chunks;
  let start = 0;
  while (start < messages.length) {
    const end = Math.min(messages.length, start + MAX_MESSAGES_PER_CHUNK);
    chunks.push({ index: chunks.length, messages: messages.slice(start, end) });
    if (end === messages.length) break;
    start = end - OVERLAP_MESSAGES;
  }
  return chunks;
}
