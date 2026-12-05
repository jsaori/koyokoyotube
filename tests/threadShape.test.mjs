import { test } from "node:test";
import assert from "node:assert/strict";

import { toDocument, toThread } from "../src/libs/threadShape.mjs";

test("Firestore の文書を画面の形にする", () => {
  const data = { simul: false, simulDatetime: "", update: true, channelId: "c", urls: ["a", "b"], updatedAt: {}, migratedAt: {} };
  assert.deepEqual(toThread(data), { simul: false, simulDatetime: "", update: true, channelId: "c", threads: [{ url: "a" }, { url: "b" }] });
  assert.deepEqual(toThread({ update: false }).threads, []);
});

test("画面の形を Firestore の文書にする（cache は持たない）", () => {
  const thread = { simul: true, simulDatetime: "2026-12-06T21:00", update: true, channelId: "c", threads: [{ url: "a", cache: true }, { url: "b" }] };
  assert.deepEqual(toDocument(thread), { simul: true, simulDatetime: "2026-12-06T21:00", update: true, channelId: "c", urls: ["a", "b"] });
});
