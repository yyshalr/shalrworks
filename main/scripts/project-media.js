import { existsSync, lstatSync, realpathSync } from "node:fs";
import { extname, join } from "node:path";

export function projectMediaPath(root, kind, id, reference, role) {
  const prefix = `/assets/generated-${kind}/${id}/`;
  const extensions = role === "video" ? [".mp4", ".webm"] : [".jpg", ".jpeg", ".png", ".webp", ".avif"];
  const extension = typeof reference === "string" ? extname(reference) : "";
  if (!extensions.includes(extension) || reference !== `${prefix}${role}${extension}`) {
    throw new Error(`${role} 路径无效，必须指向 ${prefix}${role} 的受支持文件`);
  }
  const path = join(realpathSync(root), "main/dist", reference.slice(1));
  if (!existsSync(path) || !lstatSync(path).isFile()) throw new Error(`${role} 文件不存在或不是普通文件：${path}`);
  if (realpathSync(path) !== path) throw new Error(`${role} 不能通过符号链接引用项目外素材：${path}`);
  return path;
}
