import type { ConversationIntelligence } from "@/lib/ai/schemas";
import type { ConversationAnalytics } from "./analytics";
import type { ParsedConversation } from "./types";

export function buildLore(parsed: ParsedConversation, analytics: ConversationAnalytics, intelligence: ConversationIntelligence) {
  const items = [...intelligence.recurringJokes.map((title) => ({ type: "recurring_joke", title, firstSeen: null })), ...intelligence.references.map((title) => ({ type: "reference", title, firstSeen: null }))];
  return { conversationType: parsed.conversationType, participants: parsed.participants.map((participant) => participant.displayName), messageCount: analytics.totalMessages, systemEventCount: analytics.systemEventCount, items: items.slice(0, 30), note: "Lore entries are generated from observed conversation patterns; they are not claims about events outside the uploaded chat." };
}
