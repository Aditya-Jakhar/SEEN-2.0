import type { ConversationIntelligence } from "./schemas";
import type { WhatsAppMessage } from "@/lib/whatsapp/types";

export function validateEvidence(output: ConversationIntelligence, messages: WhatsAppMessage[]): ConversationIntelligence {
  const validIds = new Set(messages.map((message) => message.id));
  return {
    ...output,
    observations: output.observations.map((observation) => ({ ...observation, supportingMessageIds: observation.supportingMessageIds.filter((id) => validIds.has(id)) })).filter((observation) => observation.supportingMessageIds.length > 0 || observation.category === "uncertainty"),
  };
}
