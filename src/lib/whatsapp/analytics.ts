import type { ParsedConversation } from "./types";

export interface ConversationAnalytics {
  totalMessages: number;
  participantMessageCounts: Record<string, number>;
  systemEventCount: number;
  dailyMessageCounts: Record<string, number>;
  monthlyMessageCounts: Record<string, number>;
  hourMessageCounts: Record<string, number>;
  emojiCounts: Record<string, number>;
  attachmentCount: number;
  deletedMessageCount: number;
}

const EMOJI_PATTERN = /[\p{Extended_Pictographic}]/gu;

export function calculateAnalytics(parsed: ParsedConversation): ConversationAnalytics {
  const result: ConversationAnalytics = { totalMessages: 0, participantMessageCounts: {}, systemEventCount: parsed.systemEventCount, dailyMessageCounts: {}, monthlyMessageCounts: {}, hourMessageCounts: {}, emojiCounts: {}, attachmentCount: 0, deletedMessageCount: 0 };
  for (const message of parsed.messages) {
    if (message.isSystem) continue;
    result.totalMessages += 1;
    if (message.senderName) result.participantMessageCounts[message.senderName] = (result.participantMessageCounts[message.senderName] ?? 0) + 1;
    const dateParts = message.timestamp.split(" ");
    const date = dateParts[0];
    const month = date.split(/[./-]/).slice(0, 2).join("-");
    result.dailyMessageCounts[date] = (result.dailyMessageCounts[date] ?? 0) + 1;
    result.monthlyMessageCounts[month] = (result.monthlyMessageCounts[month] ?? 0) + 1;
    const time = dateParts[1] ?? "unknown";
    const hour = time.split(":")[0].padStart(2, "0");
    result.hourMessageCounts[hour] = (result.hourMessageCounts[hour] ?? 0) + 1;
    for (const emoji of message.text.match(EMOJI_PATTERN) ?? []) result.emojiCounts[emoji] = (result.emojiCounts[emoji] ?? 0) + 1;
    if (message.type === "attachment") result.attachmentCount += 1;
    if (message.type === "deleted") result.deletedMessageCount += 1;
  }
  return result;
}
