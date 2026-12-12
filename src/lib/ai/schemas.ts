import { z } from "zod";

export const evidenceObservationSchema = z.object({
  observationId: z.string().min(1).max(80),
  category: z.enum(["topic", "incident", "recurring_joke", "reference", "tradition", "interaction", "uncertainty"]),
  title: z.string().min(1).max(160),
  detail: z.string().min(1).max(1200),
  supportingMessageIds: z.array(z.string()).max(12),
  confidence: z.number().min(0).max(1),
});

export const conversationIntelligenceSchema = z.object({
  topics: z.array(z.string().min(1).max(120)).max(20),
  notableIncidents: z.array(z.string().min(1).max(300)).max(20),
  recurringJokes: z.array(z.string().min(1).max(300)).max(20),
  references: z.array(z.string().min(1).max(160)).max(20),
  uncertainties: z.array(z.string().min(1).max(300)).max(12),
  observations: z.array(evidenceObservationSchema).max(30),
});

export type ConversationIntelligence = z.infer<typeof conversationIntelligenceSchema>;

export const personProfileSchema = z.object({
  archetypeTitle: z.string().min(1).max(120),
  narrative: z.string().min(1).max(1800),
  communicationFingerprint: z.string().min(1).max(800),
  humourProfile: z.string().min(1).max(800),
  signatureTraits: z.array(z.object({ title: z.string().min(1).max(100), detail: z.string().min(1).max(600), supportingMessageIds: z.array(z.string()).max(8), confidence: z.number().min(0).max(1) })).max(8),
  conversationHabits: z.array(z.string().min(1).max(300)).max(8),
  communicationBlindSpots: z.array(z.string().min(1).max(300)).max(6),
  signatureSentence: z.string().min(1).max(240),
});

export type PersonProfile = z.infer<typeof personProfileSchema>;

export const groupProfileSchema = z.object({
  archetypeTitle: z.string().min(1).max(120),
  narrative: z.string().min(1).max(1800),
  humourStyle: z.string().min(1).max(800),
  recurringPatterns: z.array(z.object({ title: z.string().min(1).max(120), detail: z.string().min(1).max(600), supportingMessageIds: z.array(z.string()).max(8), confidence: z.number().min(0).max(1) })).max(10),
  awards: z.array(z.object({ title: z.string().min(1).max(120), recipient: z.string().min(1).max(120), explanation: z.string().min(1).max(500), supportingMessageIds: z.array(z.string()).max(8) })).max(8),
});

export type GroupProfile = z.infer<typeof groupProfileSchema>;

export const geminiJsonSchema = {
  type: "object",
  properties: {
    topics: { type: "array", items: { type: "string" } },
    notableIncidents: { type: "array", items: { type: "string" } },
    recurringJokes: { type: "array", items: { type: "string" } },
    references: { type: "array", items: { type: "string" } },
    uncertainties: { type: "array", items: { type: "string" } },
    observations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          observationId: { type: "string" },
          category: { type: "string", enum: ["topic", "incident", "recurring_joke", "reference", "tradition", "interaction", "uncertainty"] },
          title: { type: "string" },
          detail: { type: "string" },
          supportingMessageIds: { type: "array", items: { type: "string" } },
          confidence: { type: "number" },
        },
        required: ["observationId", "category", "title", "detail", "supportingMessageIds", "confidence"],
      },
    },
  },
  required: ["topics", "notableIncidents", "recurringJokes", "references", "uncertainties", "observations"],
} as const;

export const personProfileJsonSchema = { type: "object", properties: { archetypeTitle: { type: "string" }, narrative: { type: "string" }, communicationFingerprint: { type: "string" }, humourProfile: { type: "string" }, signatureTraits: { type: "array", items: { type: "object", properties: { title: { type: "string" }, detail: { type: "string" }, supportingMessageIds: { type: "array", items: { type: "string" } }, confidence: { type: "number" } }, required: ["title", "detail", "supportingMessageIds", "confidence"] } }, conversationHabits: { type: "array", items: { type: "string" } }, communicationBlindSpots: { type: "array", items: { type: "string" } }, signatureSentence: { type: "string" } }, required: ["archetypeTitle", "narrative", "communicationFingerprint", "humourProfile", "signatureTraits", "conversationHabits", "communicationBlindSpots", "signatureSentence"] } as const;

export const groupProfileJsonSchema = { type: "object", properties: { archetypeTitle: { type: "string" }, narrative: { type: "string" }, humourStyle: { type: "string" }, recurringPatterns: { type: "array", items: { type: "object", properties: { title: { type: "string" }, detail: { type: "string" }, supportingMessageIds: { type: "array", items: { type: "string" } }, confidence: { type: "number" } }, required: ["title", "detail", "supportingMessageIds", "confidence"] } }, awards: { type: "array", items: { type: "object", properties: { title: { type: "string" }, recipient: { type: "string" }, explanation: { type: "string" }, supportingMessageIds: { type: "array", items: { type: "string" } } }, required: ["title", "recipient", "explanation", "supportingMessageIds"] } } }, required: ["archetypeTitle", "narrative", "humourStyle", "recurringPatterns", "awards"] } as const;
