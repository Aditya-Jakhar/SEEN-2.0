import test from "node:test";
import assert from "node:assert/strict";
import { analysisObjectKey, conversationObjectKey } from "../src/lib/storage/keys";

test("storage keys are session-scoped and path-safe", () => {
  assert.equal(conversationObjectKey("session_1234", "chat_1234"), "sessions/session_1234/conversations/chat_1234/source.txt");
  assert.equal(analysisObjectKey("session_1234", "chat_1234", "analysis_1234"), "sessions/session_1234/conversations/chat_1234/analyses/analysis_1234.json");
  assert.throws(() => conversationObjectKey("../../escape", "chat_1234"));
});
