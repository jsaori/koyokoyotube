import { test } from "node:test";
import assert from "node:assert/strict";

import { formatVideoDuration } from "../src/libs/videoDuration.mjs";

test("1 時間未満は mm:ss", () => {
  assert.equal(formatVideoDuration(0), "00:00");
  assert.equal(formatVideoDuration(5), "00:05");
  assert.equal(formatVideoDuration(65), "01:05");
  assert.equal(formatVideoDuration(3599), "59:59");
});

test("1 時間以上は h:mm:ss（分が 0 でも 2 桁で残す）", () => {
  assert.equal(formatVideoDuration(3600), "1:00:00");
  assert.equal(formatVideoDuration(3605), "1:00:05");
  assert.equal(formatVideoDuration(2 * 3600 + 3 * 60 + 4), "2:03:04");
});

test("24 時間を超えても時間で数える。小数・不正な値も崩れない", () => {
  assert.equal(formatVideoDuration(25 * 3600), "25:00:00");
  assert.equal(formatVideoDuration(65.9), "01:05");
  assert.equal(formatVideoDuration(undefined), "00:00");
  assert.equal(formatVideoDuration(-3), "00:00");
});
