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
