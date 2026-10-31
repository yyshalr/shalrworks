import assert from "node:assert/strict";
import fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import config from "../vite.config.js";
import { cleanBuildOutput, writeBuildAssets } from "../scripts/build-assets.js";

function fixture(t) {
  const root = fs.mkdtempSync(join(tmpdir(), "shalr-build-assets-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const publicDir = join(root, "main/public");
  const outDir = join(root, "main/dist");
  fs.mkdirSync(join(publicDir, "assets/generated-images"), { recursive: true });
  fs.writeFileSync(join(publicDir, "assets/font.woff2"), "ordinary-public");
  fs.writeFileSync(join(publicDir, "assets/generated-images/stale"), "must-not-be-copied");
  for (const kind of ["images", "videos"]) {
    const folder = join(outDir, "assets", `generated-${kind}`, "test");
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(join(folder, "media"), `original-${kind}`);
  }
  return { root, outDir };
}

test("重复构建仅清理页面和打包资源，两个素材库的内容与 inode 保持不变", (t) => {
  const { root, outDir } = fixture(t);
  const media = ["images", "videos"].map((kind) => join(outDir, "assets", `generated-${kind}`, "test/media"));
  const before = media.map((path) => fs.statSync(path).ino);
  for (let build = 0; build < 2; build++) {
    fs.writeFileSync(join(outDir, "old.html"), "old-page");
    fs.writeFileSync(join(outDir, "assets/old-hash.js"), "old-js");
    cleanBuildOutput(outDir);
    fs.writeFileSync(join(outDir, "index.html"), "new-html");
    writeBuildAssets(root, outDir);
    media.forEach((path, index) => {
      assert.equal(fs.statSync(path).ino, before[index]);
      assert.equal(fs.readFileSync(path, "utf8"), `original-${index ? "videos" : "images"}`);
    });
    assert.equal(fs.readFileSync(join(outDir, "assets/font.woff2"), "utf8"), "ordinary-public");
    assert.equal(fs.readFileSync(join(outDir, "index.html"), "utf8"), "new-html");
    for (const name of ["old.html", "assets/old-hash.js", "assets/generated-images/stale"]) assert.ok(!fs.existsSync(join(outDir, name)));
  }
});

test("assets 是符号链接时停止，不清理链接目标或已有页面", (t) => {
  const { root, outDir } = fixture(t);
  fs.rmSync(join(outDir, "assets"), { recursive: true });
  const privateDir = join(root, "private");
  fs.mkdirSync(privateDir);
  fs.writeFileSync(join(privateDir, "keep"), "safe");
  fs.writeFileSync(join(outDir, "keep.html"), "safe-page");
  fs.symlinkSync(privateDir, join(outDir, "assets"));
  assert.throws(() => cleanBuildOutput(outDir), /普通目录/);
  assert.equal(fs.readFileSync(join(privateDir, "keep"), "utf8"), "safe");
  assert.equal(fs.readFileSync(join(outDir, "keep.html"), "utf8"), "safe-page");
});

test("拒绝清空唯一素材库或改变构建输出目录的配置", () => {
  const plugin = config.plugins.find((item) => item.name === "contents-pages");
  const root = fileURLToPath(new URL("../", import.meta.url));
  const valid = { command: "build", root, build: { ...config.build, outDir: "dist" } };
  plugin.configResolved(valid);
  for (const change of [{ emptyOutDir: true }, { copyPublicDir: true }, { outDir: "elsewhere" }]) {
    assert.throws(() => plugin.configResolved({ ...valid, build: { ...valid.build, ...change } }), /唯一作品素材/);
  }
});
