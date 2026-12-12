import test from "node:test";
import assert from "node:assert/strict";
import { chunkMessages } from "../src/lib/ai/chunking";
import { conversationIntelligenceSchema } from "../src/lib/ai/schemas";
import { validateEvidence } from "../src/lib/ai/validation";
import type { WhatsAppMessage } from "../src/lib/whatsapp/types";

function message(id: string): WhatsAppMessage { return { id, ordinal: 0, timestamp: "01/01/26 10:00", senderId: "p", senderName: "Alex", text: id, type: "text", isSystem: false }; }

test("chunks messages with bounded overlap", () => {
  const messages = Array.from({ length: 85 }, (_, index) => message(`m${index}`));
  const chunks = chunkMessages(messages);
  assert.equal(chunks.length, 3);
  assert.equal(chunks[0].messages.length, 40);
  assert.equal(chunks[1].messages[0].id, "m36");
  assert.equal(chunks[2].messages.at(-1)?.id, "m84");
});

test("schema and evidence validation reject unsupported message IDs", () => {
  const parsed = conversationIntelligenceSchema.parse({ topics: [], notableIncidents: [], recurringJokes: [], references: [], uncertainties: [], observations: [{ observationId: "o1", category: "topic", title: "Topic", detail: "Evidence-backed", supportingMessageIds: ["m1", "fake"], confidence: 0.8 }] });
  const validated = validateEvidence(parsed, [message("m1")]);
  assert.deepEqual(validated.observations[0].supportingMessageIds, ["m1"]);
});
