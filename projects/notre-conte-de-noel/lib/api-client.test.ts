import assert from "node:assert/strict";
import test from "node:test";
import { CLIENT_ERROR, readResponseJson } from "./api-client.ts";

test("un body non-JSON ne lève pas Unexpected end of JSON input", async () => {
  const empty = await readResponseJson(new Response("", { status: 500 })).catch((e: Error) => e);
  assert.ok(empty instanceof Error);
  assert.equal(empty.message, CLIENT_ERROR);
  assert.doesNotMatch(empty.message, /Unexpected end of JSON input/);

  const html = await readResponseJson(new Response("<html>oops</html>", { status: 500 })).catch((e: Error) => e);
  assert.ok(html instanceof Error);
  assert.equal(html.message, CLIENT_ERROR);
});
