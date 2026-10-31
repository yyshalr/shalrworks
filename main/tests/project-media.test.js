import assert from "node:assert/strict";
import fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { projectMediaPath } from "../scripts/project-media.js";

test("只接受当前项目的精确 dist 文件地址，拒绝旧路径、越界和符号链接", (t) => {
  const root = fs.mkdtempSync(join(tmpdir(), "shalr-media-path-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const folder = join(root, "main/dist/assets/generated-images/test");
  fs.mkdirSync(folder, { recursive: true });
  const path = join(folder, "image.png");
  fs.writeFileSync(path, "fixture");
  const ref = "/assets/generated-images/test/image.png";
  assert.equal(projectMediaPath(root, "images", "test", ref, "image"), fs.realpathSync(path));
  for (const bad of ["「本体」old.png", "/assets/generated-images/other/image.png", "/assets/generated-videos/test/image.png", "/assets/generated-images/test/../test/image.png", ref + "?x=1", ref.replace("image.png", "palette.png"), ref.replace(".png", ".PNG"), ref.replace(".png", ".exe")]) {
    assert.throws(() => projectMediaPath(root, "images", "test", bad, "image"), /路径无效/);
  }
  fs.rmSync(path);
  assert.throws(() => projectMediaPath(root, "images", "test", ref, "image"), /不存在/);
  const outside = join(root, "private.png");
  fs.writeFileSync(outside, "private");
  fs.symlinkSync(outside, path);
  assert.throws(() => projectMediaPath(root, "images", "test", ref, "image"), /普通文件/);
  fs.rmSync(path);
  fs.rmSync(folder, { recursive: true });
  fs.symlinkSync(root, folder);
  fs.writeFileSync(join(root, "image.png"), "private");
  assert.throws(() => projectMediaPath(root, "images", "test", ref, "image"), /符号链接/);
});
