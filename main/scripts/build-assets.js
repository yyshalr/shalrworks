import fs from "node:fs";
import { join } from "node:path";

const mediaDirectories = ["generated-images", "generated-videos"];

export function cleanBuildOutput(outDir) {
  if (!fs.existsSync(outDir)) return;
  if (!fs.lstatSync(outDir).isDirectory()) throw new Error("构建目录必须是普通目录");
  const assets = join(outDir, "assets");
  if (fs.existsSync(assets) && !fs.lstatSync(assets).isDirectory()) throw new Error("assets 必须是普通目录，停止清理");
  for (const entry of fs.readdirSync(outDir)) {
    const path = join(outDir, entry);
    if (entry !== "assets") {
      fs.rmSync(path, { recursive: true, force: true });
      continue;
    }
    for (const asset of fs.readdirSync(path)) {
      if (!mediaDirectories.includes(asset)) fs.rmSync(join(path, asset), { recursive: true, force: true });
    }
  }
}

export function writeBuildAssets(root, outDir) {
  const publicDir = join(root, "main/public");
  const generated = mediaDirectories.map((name) => join(publicDir, "assets", name));
  fs.cpSync(publicDir, outDir, {
    recursive: true,
    dereference: true,
    filter: (source) => !generated.includes(source),
  });
}
