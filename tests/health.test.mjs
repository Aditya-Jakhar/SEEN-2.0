import test from "node:test";
import assert from "node:assert/strict";

test("project identity is SEEN", async () => {
  const packageJson = await import("../package.json", { with: { type: "json" } });
  assert.equal(packageJson.default.name, "seen-chat-universe");
  assert.match(packageJson.default.description, /Summarising Everything Everyone Neglected/);
});
