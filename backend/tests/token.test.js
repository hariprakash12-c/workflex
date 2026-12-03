const test = require("node:test");
const assert = require("node:assert/strict");
const { signToken, verifyToken } = require("../utils/token");

process.env.JWT_SECRET = "test_secret_with_more_than_32_characters_long";

test("signed session token contains the user identity and role", () => {
  const token = signToken({ _id: "abc123", role: "Worker" });
  const payload = verifyToken(token);
  assert.equal(payload.sub, "abc123");
  assert.equal(payload.role, "Worker");
  assert.ok(payload.exp > payload.iat);
});

test("modified token signatures are rejected", () => {
  const token = signToken({ _id: "abc123", role: "Worker" });
  const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
  assert.equal(verifyToken(tampered), null);
});

test("malformed tokens are rejected", () => {
  assert.equal(verifyToken("not-a-token"), null);
});
