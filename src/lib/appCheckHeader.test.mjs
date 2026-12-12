import assert from "node:assert/strict";
import test from "node:test";
import { applyAppCheckHeader } from "./appCheckHeader.mjs";

test("forwards a trimmed App Check token", () => {
  const headers = new Headers();
  applyAppCheckHeader(headers, { "x-firebase-appcheck": "  token-1  " });
  assert.equal(headers.get("X-Firebase-AppCheck"), "token-1");
});

test("ignores a missing or blank App Check token", () => {
  const headers = new Headers();
  applyAppCheckHeader(headers, {});
  applyAppCheckHeader(headers, { "x-firebase-appcheck": "   " });
  assert.equal(headers.get("X-Firebase-AppCheck"), null);
});
