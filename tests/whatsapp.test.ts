import test from "node:test";
import assert from "node:assert/strict";
import { calculateAnalytics } from "../src/lib/whatsapp/analytics";
import { parseWhatsAppExport } from "../src/lib/whatsapp/parser";

const sample = `[31/12/25, 11:59 PM] Alice: Happy new year 🎉\n[31/12/25, 11:59 PM] Bob: Same!\ncontinuing on another line\n01/01/26, 00:05 - Alice: <attached: image omitted>\n01/01/26, 00:06 - Bob changed the group subject to "SEEN"`;

test("parses bracketed and unbracketed formats, multiline text, and system events", () => {
  const parsed = parseWhatsAppExport(sample);
  assert.equal(parsed.messages.length, 4);
  assert.equal(parsed.participants.length, 2);
  assert.equal(parsed.conversationType, "direct");
  assert.equal(parsed.systemEventCount, 1);
  assert.equal(parsed.messages[1].text, "Same!\ncontinuing on another line");
  assert.equal(parsed.messages[2].type, "attachment");
  assert.equal(parsed.messages[3].isSystem, true);
});

test("produces deterministic IDs and analytics", () => {
  const first = parseWhatsAppExport(sample);
  const second = parseWhatsAppExport(sample);
  assert.deepEqual(first.messages.map((message) => message.id), second.messages.map((message) => message.id));
  const analytics = calculateAnalytics(first);
  assert.equal(analytics.totalMessages, 3);
  assert.equal(analytics.participantMessageCounts.Alice, 2);
  assert.equal(analytics.participantMessageCounts.Bob, 1);
  assert.equal(analytics.attachmentCount, 1);
  assert.equal(analytics.emojiCounts["🎉"], 1);
});

test("does not treat malformed input as a participant message", () => {
  const parsed = parseWhatsAppExport("not a whatsapp export\nhello");
  assert.equal(parsed.messages.length, 0);
  assert.equal(parsed.participants.length, 0);
  assert.ok(parsed.warnings.length > 0);
});
