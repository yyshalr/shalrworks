import assert from "node:assert/strict";
import test from "node:test";
import { latestWindow, videoDescription } from "../src/video-catalog-labels.js";

const uploaded = Date.parse("2026-10-30T12:00:00.000Z");
const work = { uploadedAt: new Date(uploaded).toISOString(), kind: "实验短片", year: 2026, duration: "00:05" };

test("最新一批从上传时刻到未满 72 小时显示最新，恰好到期即移除", () => {
  for (const age of [0, 1000, latestWindow - 1]) assert.ok(videoDescription(work, uploaded, uploaded + age).startsWith("最新 · "));
  for (const age of [latestWindow, latestWindow + 1]) assert.equal(videoDescription(work, uploaded, uploaded + age), "实验短片 / 2026 · 00:05");
});

test("同批项目均可标记，旧批次、未来时间和无效时间不标记", () => {
  assert.ok(videoDescription({ ...work, title: "同批 B" }, uploaded, uploaded + 1000).startsWith("最新"));
  assert.ok(!videoDescription(work, uploaded + 1000, uploaded + 2000).startsWith("最新"));
  assert.ok(!videoDescription(work, uploaded, uploaded - 1).startsWith("最新"));
  assert.ok(!videoDescription({ ...work, uploadedAt: "invalid" }, uploaded, uploaded).startsWith("最新"));
});
