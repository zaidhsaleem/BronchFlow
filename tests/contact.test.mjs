import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { POST } from "../app/api/contact/route.ts";
const dir = await mkdtemp(join(tmpdir(), "bronchflow-test-"));
process.env.CONTACT_DIR = dir;
after(() => rm(dir, { recursive: true, force: true }));
const send = (body, type = "application/json") =>
  POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "content-type": type },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
const valid = {
  name: " Test ",
  email: "team@example.org",
  message: "Test message",
};
for (const [label, data, status] of [
  ["malformed JSON", "{", 400],
  ["missing fields", {}, 400],
  ["empty name", { ...valid, name: "  " }, 400],
  ["empty message", { ...valid, message: "  " }, 400],
  ["invalid email", { ...valid, email: "a@b@c.net" }, 400],
  ["missing email domain suffix", { ...valid, email: "a@b" }, 400],
  ["oversized message", { ...valid, message: "x".repeat(4001) }, 400],
  ["size guard", "a".repeat(32769), 413],
  ["invalid phone type", { ...valid, phone: 42 }, 400],
])
  test(label, async () => assert.equal((await send(data)).status, status));
test("reject non JSON", async () =>
  assert.equal((await send(valid, "text/plain")).status, 415));
test("save separate trimmed messages with optional phone", async () => {
  assert.deepEqual(await readdir(dir), []);
  const replies = await Promise.all([
    send({ ...valid, extra: "ignored" }),
    send({ ...valid, phone: "+94 123" }),
  ]);
  assert.ok(replies.every((r) => r.status === 201));
  const files = await readdir(dir);
  assert.equal(files.length, 2);
  for (const f of files) {
    const item = JSON.parse(await readFile(join(dir, f), "utf8"));
    assert.equal(item.name, "Test");
    assert.ok(!("extra" in item));
    assert.equal(item.message, valid.message);
  }
  process.env.CONTACT_DIR = join(dir, files[0]);
  assert.equal((await send(valid)).status, 503);
});
