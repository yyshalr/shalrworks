import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { basename, dirname, join, relative } from "node:path";
import ffprobeStatic from "ffprobe-static";
import { projectMediaPath } from "./project-media.js";
import { formatDuration } from "../src/video-preview.js";

export const videoCategories = { 动画视频: "animation", 剧情短片: "story", 实验短片: "experimental" };
export const templatePath = "main/Template contents/video Template/index.html";
const owner = "shalrworks-video-projects-v1\n";
const alphabet = new Intl.Collator("en", { sensitivity: "base" });

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

export function mediaInfo(path) {
  const info = JSON.parse(execFileSync(ffprobeStatic.path, ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", path], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
  const stream = info.streams?.[0];
  if (!stream?.width || !stream.height) throw new Error(`素材无法读取：${path}`);
  return { width: stream.width, height: stream.height, seconds: Number(info.format?.duration) };
}

export function loadVideoProjects(root) {
  const material = join(root, "Material/videos");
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
    for (const key of ["id", "title", "description", "summary", "category", "software", "audio", "uploadedAt"]) {
      if (typeof data[key] !== "string" || !data[key].trim() || /替换该文字|从下方挑选/.test(data[key])) fail(`${key} 未填写`);
    }
    if (data.type !== "video" || !Object.hasOwn(videoCategories, data.category) || !Number.isInteger(data.year) || data.year < 0) fail("类型、分类或年份无效");
    if (/[^a-z0-9-]/.test(data.id) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.id)) fail("id 必须是小写英文、数字及单连字符组成的路径段，取自许可的希望展示的域名");
    if (ids.has(data.id) || titles.has(data.title) || existsSync(join(root, "Material/images", data.title))) fail("项目标识或标题重名");
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(data.uploadedAt) || !Number.isFinite(Date.parse(data.uploadedAt)) || new Date(data.uploadedAt).toISOString().slice(0, 19) !== data.uploadedAt.slice(0, 19)) fail("uploadedAt 必须是有效 UTC 时间");
    ids.add(data.id); titles.add(data.title);
    const readAsset = (reference, role) => {
      const path = projectMediaPath(root, "videos", data.id, reference, role);
      return { path, name: basename(path), ...mediaInfo(path) };
    };
    if (!data.assets || !Array.isArray(data.assets.stills) || data.assets.stills.length < 3 || new Set(data.assets.stills).size !== data.assets.stills.length) fail("至少需要三张独立导出帧");
    const video = readAsset(data.assets.video, "video");
    const cover = readAsset(data.assets.cover, "cover");
    const stills = data.assets.stills.map((name, index) => readAsset(name, `still-${index + 1}`));
    if (!Number.isFinite(video.seconds) || video.seconds <= 0) fail("视频时长无效");
    const assetsBase = `/assets/generated-videos/${encodeURIComponent(data.id)}`;
    const files = [video, cover, ...stills];
    projects.push({
      ...data, category: videoCategories[data.category], kind: data.category,
      url: `/videos/${encodeURIComponent(data.id)}/`,
      poster: `${assetsBase}/${files[1].name}`, src: `${assetsBase}/${files[0].name}`,
      duration: formatDuration(video.seconds), width: cover.width, height: cover.height,
      videoWidth: video.width, videoHeight: video.height,
      stills: files.slice(2, 5).map((file) => ({ src: `${assetsBase}/${file.name}`, width: file.width, height: file.height })),
      files,
    });
  }
  return projects.sort((a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt) || alphabet.compare(a.title, b.title) || a.id.localeCompare(b.id));
}

export function videoCatalog(projects) {
  return projects.map(({ id, title, description, year, category, kind, software, audio, uploadedAt, url, poster, duration, width, height }) => ({ id, title, description, year, category, kind, software, audio, uploadedAt, url, poster, duration, width, height }));
}

export function renderVideoDetail(template, project, projects, preview = false) {
  const e = escapeHtml;
  const index = projects.findIndex((item) => item.id === project.id);
  if (index < 0) throw new Error("视频详情项目不在全部作品序列中");
  const adjacent = (item, previous) => {
    const label = previous ? '<span aria-hidden="true">←</span> 上一个作品' : '下一个作品 <span aria-hidden="true">→</span>';
    return item ? `<a href="${e(item.url)}">${label}</a>` : `<button type="button" disabled>${label}</button>`;
  };
  const text = Object.fromEntries(["title", "description", "year", "kind", "software", "audio", "duration", "src", "poster", "videoWidth", "videoHeight"].map((key) => [key, e(project[key])]));
  const values = {
    ...text,
    robots: preview ? '<meta name="robots" content="noindex" />' : "",
    intro: e(project.description).replaceAll("\n", "<br />"),
    summary: e(project.summary).replaceAll("\n", "<br />"),
    position: `${String(index + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`,
    previous: adjacent(projects[index - 1], true), next: adjacent(projects[index + 1], false),
    previousUrl: e(projects[index - 1]?.url || ""), nextUrl: e(projects[index + 1]?.url || ""),
    previousDisabled: index === 0 ? "disabled" : "", nextDisabled: index === projects.length - 1 ? "disabled" : "",
    stills: project.stills.map((still, index) => `<figure><img src="${e(still.src)}" alt="${e(project.title)} 镜头片段 ${index + 1}" width="${still.width}" height="${still.height}" loading="lazy" /><figcaption>${String(index + 1).padStart(2, "0")}</figcaption></figure>`).join("\n            "),
  };
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key) => {
    if (!Object.hasOwn(values, key)) throw new Error(`视频模板有未知占位符：${key}`);
    return values[key];
  });
}

export function prepareVideoProjects(root, projects) {
  root = realpathSync(root);
  const pages = join(root, "main/.generated/videos");
  const assets = join(root, "main/public/assets/generated-videos");
  const marker = join(pages, ".owner");
  if ((existsSync(pages) || existsSync(assets)) && (!existsSync(marker) || readFileSync(marker, "utf8") !== owner)) throw new Error("生成目录已存在但不属于本生成器，停止以免覆盖");
  const template = readFileSync(join(root, templatePath), "utf8");
  // Render before touching previous outputs, so template errors cannot destroy a working generation.
  const html = projects.map((project) => renderVideoDetail(template, project, projects));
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
    inputs[`video-${project.id}`] = entry;
  });
  return inputs;
}
