import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { projectMediaPath } from "./project-media.js";
import { escapeHtml, mediaInfo } from "./video-projects.js";

export const imageCategories = { LOGO: "logo", 海报: "poster", 画册: "album", 折页: "brochure", 包装: "packaging", 杂志: "magazine", 概念: "concept", 网站: "website" };
export const imageTemplatePath = "main/Template contents/image Template/index.html";
const owner = "shalrworks-image-projects-v1\n";
const alphabet = new Intl.Collator("en", { sensitivity: "base" });

export function loadImageProjects(root) {
  const material = join(root, "Material/images");
  if (!existsSync(material)) return [];
  const projects = [];
  const ids = new Set();
  const titles = new Set();
  for (const directory of readdirSync(material, { withFileTypes: true })) {
    const folder = join(material, directory.name);
    const metadata = join(folder, "project.json");
    if (!directory.isDirectory() || !existsSync(metadata)) continue;
    if (!lstatSync(metadata).isFile()) throw new Error(`${metadata}：项目 JSON 必须是目录内普通文件`);
    const data = JSON.parse(readFileSync(metadata, "utf8"));
    const fail = (message) => { throw new Error(`${metadata}：${message}`); };
    for (const key of ["id", "title", "description", "mood", "category", "creator", "uploadedAt"]) {
      if (typeof data[key] !== "string" || !data[key].trim() || /替换该文字|从下方挑选/.test(data[key])) fail(`${key} 未填写`);
    }
    if (data.type !== "image" || !Object.hasOwn(imageCategories, data.category) || !Number.isInteger(data.year) || data.year < 0) fail("类型、分类或年份无效");
    if (/[^a-z0-9-]/.test(data.id) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.id)) fail("id 必须是小写英文、数字及单连字符组成的路径段，取自许可的希望展示的域名");
    if (ids.has(data.id) || titles.has(data.title) || existsSync(join(root, "Material/videos", data.title))) fail("项目标识或标题重名");
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(data.uploadedAt) || !Number.isFinite(Date.parse(data.uploadedAt)) || new Date(data.uploadedAt).toISOString().slice(0, 19) !== data.uploadedAt.slice(0, 19)) fail("uploadedAt 必须是有效 UTC 时间");
    ids.add(data.id); titles.add(data.title);
    const assetsBase = `/assets/generated-images/${encodeURIComponent(data.id)}`;
    const files = ["image", "graphic", "palette"].map((role) => {
      const path = projectMediaPath(root, "images", data.id, data.assets?.[role], role);
      return { role, path, name: basename(path), ...mediaInfo(path) };
    });
    const [image, graphic, palette] = files.map((file) => ({ src: `${assetsBase}/${file.name}`, width: file.width, height: file.height }));
    projects.push({ ...data, category: imageCategories[data.category], kind: data.category, url: `/images/${encodeURIComponent(data.id)}/`, image: image.src, width: image.width, height: image.height, graphic, palette, files });
  }
  return projects.sort((a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt) || alphabet.compare(a.title, b.title) || a.id.localeCompare(b.id));
}

export function imageCatalog(projects) {
  return projects.map(({ id, title, category, kind, year, url, image, width, height }) => ({ id, title, category, kind, year, url, image, width, height }));
}

export function renderImageDetail(template, project, projects, preview = false) {
  const e = escapeHtml;
  const index = projects.findIndex((item) => item.id === project.id);
  if (index < 0) throw new Error("美术详情项目不在全部作品序列中");
  const adjacent = (item, previous) => {
    const label = previous ? '<span aria-hidden="true">←</span> 上一个作品' : '下一个作品 <span aria-hidden="true">→</span>';
    return item ? `<a href="${e(item.url)}">${label}</a>` : `<button type="button" disabled>${label}</button>`;
  };
  const text = Object.fromEntries(["title", "description", "year", "kind", "creator", "image", "width", "height"].map((key) => [key, e(project[key])]));
  const values = {
    ...text,
    robots: preview ? '<meta name="robots" content="noindex" />' : "",
    summary: e(project.description).replaceAll("\n", "<br />"),
    mood: project.mood.trim().split(/\n\s*\n/).map((paragraph) => `<p>${e(paragraph).replaceAll("\n", "<br />")}</p>`).join("\n              "),
    position: `${String(index + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`,
    graphic: e(project.graphic.src), graphicWidth: project.graphic.width, graphicHeight: project.graphic.height,
    palette: e(project.palette.src), paletteWidth: project.palette.width, paletteHeight: project.palette.height,
    previous: adjacent(projects[index - 1], true), next: adjacent(projects[index + 1], false),
  };
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key) => {
    if (!Object.hasOwn(values, key)) throw new Error(`美术模板有未知占位符：${key}`);
    return values[key];
  });
}

export function prepareImageProjects(root, projects) {
  root = realpathSync(root);
  const pages = join(root, "main/.generated/images");
  const assets = join(root, "main/public/assets/generated-images");
  const marker = join(pages, ".owner");
  if ((existsSync(pages) || existsSync(assets)) && (!existsSync(marker) || readFileSync(marker, "utf8") !== owner)) throw new Error("生成目录已存在但不属于本生成器，停止以免覆盖");
  const template = readFileSync(join(root, imageTemplatePath), "utf8");
  const html = projects.map((project) => renderImageDetail(template, project, projects));
  rmSync(pages, { recursive: true, force: true });
  rmSync(assets, { recursive: true, force: true });
  mkdirSync(pages, { recursive: true });
  writeFileSync(marker, owner);
  const inputs = {};
  projects.forEach((project, index) => {
    const entry = join(pages, project.id, "index.html");
    mkdirSync(dirname(entry), { recursive: true });
    writeFileSync(entry, html[index]);
    const destination = join(assets, project.id);
    mkdirSync(destination, { recursive: true });
    for (const file of project.files) symlinkSync(relative(destination, file.path), join(destination, file.name));
    inputs[`image-${project.id}`] = entry;
  });
  return inputs;
}
