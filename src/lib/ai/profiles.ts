import { generateStructured } from "./gemini";
import { groupProfileJsonSchema, groupProfileSchema, personProfileJsonSchema, personProfileSchema, type GroupProfile, type PersonProfile } from "./schemas";
import { buildGroupProfilePrompt, buildPersonProfilePrompt } from "./prompts/profile-v1";
import { validateEvidence } from "./validation";
import type { ParsedConversation } from "@/lib/whatsapp/types";

export async function analyzePerson(parsed: ParsedConversation, participantId: string): Promise<{ participant: string; profile: PersonProfile; model: string }> {
  const participant = parsed.participants.find((item) => item.id === participantId);
  if (!participant) throw new Error("Participant not found.");
  const messages = parsed.messages.filter((message) => message.senderId === participantId && !message.isSystem).slice(-120);
  const result = await generateStructured(buildPersonProfilePrompt(participant.displayName, messages), personProfileJsonSchema, personProfileSchema);
  const profile = { ...result.output, signatureTraits: result.output.signatureTraits.map((trait) => ({ ...trait, supportingMessageIds: trait.supportingMessageIds.filter((id) => messages.some((message) => message.id === id)) })).filter((trait) => trait.supportingMessageIds.length > 0) };
  return { participant: participant.displayName, profile, model: result.model };
}

export async function analyzeGroup(parsed: ParsedConversation): Promise<{ profile: GroupProfile; model: string }> {
  const messages = parsed.messages.filter((message) => !message.isSystem).slice(-160);
  const result = await generateStructured(buildGroupProfilePrompt(messages, parsed.participants.map((participant) => participant.displayName)), groupProfileJsonSchema, groupProfileSchema);
  const validIds = new Set(messages.map((message) => message.id));
  const profile = { ...result.output, recurringPatterns: result.output.recurringPatterns.map((pattern) => ({ ...pattern, supportingMessageIds: pattern.supportingMessageIds.filter((id) => validIds.has(id)) })).filter((pattern) => pattern.supportingMessageIds.length > 0), awards: result.output.awards.map((award) => ({ ...award, supportingMessageIds: award.supportingMessageIds.filter((id) => validIds.has(id)) })).filter((award) => award.supportingMessageIds.length > 0) };
  return { profile, model: result.model };
}
