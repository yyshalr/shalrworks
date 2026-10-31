import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import config from "../vite.config.js";
import { escapeHtml, loadVideoProjects, videoCatalog } from "../scripts/video-projects.js";

const plugin = config.plugins.find((item) => item.name === "contents-pages");
const catalog = JSON.parse(plugin.load("\0virtual:video-catalog").slice("export default ".length, -1));

test("视频列表包含全部已归档项目，页面数据不携带视频本体或许可", () => {
  const projects = loadVideoProjects(fileURLToPath(new URL("../../", import.meta.url)));
  assert.ok(projects.length > 0);
  assert.deepEqual(catalog, videoCatalog(projects));
  for (const work of catalog) {
    assert.ok(/^\d+:\d{2}(?::\d{2})?$/.test(work.duration));
    assert.ok(work.width > 0 && work.height > 0);
    assert.ok(work.url.startsWith("/videos/"));
    assert.ok(!Object.hasOwn(work, "src"));
    assert.ok(!Object.hasOwn(work, "assets"));
    assert.equal(work.software, projects.find((project) => project.id === work.id).software);
    assert.equal(work.audio, projects.find((project) => project.id === work.id).audio);
  }
  assert.ok(!plugin.load("\0virtual:video-catalog").includes(".mp4"));
  assert.equal(plugin.resolveId("virtual:video-catalog"), "\0virtual:video-catalog");
});

test("视频目录和首页仅引用封面与详情，首页按完整 Contents 顺序并填充首个项目资料", () => {
  const entry = config.build.rollupOptions.input.videos;
  const html = plugin.transformIndexHtml(readFileSync(entry, "utf8"), { filename: entry });
  assert.equal((html.match(/class="image-work"/g) || []).length, catalog.length);
  assert.ok(html.includes(`${String(catalog.length).padStart(2, "0")} 部作品`));
  assert.ok(!/<video\b|\.mp4|\.docx|临时预览|复用 Flow/.test(html));
  for (const work of catalog) {
    assert.ok(html.includes(`href="${work.url}"`));
    assert.ok(html.includes(`src="${work.poster}"`));
    assert.ok(html.includes(`<h2>${work.title}</h2>`));
  }
  for (const category of ["all", "animation", "story", "experimental"]) assert.ok(html.includes(`data-filter="${category}"`));
  const homeEntry = config.build.rollupOptions.input.main;
  const home = plugin.transformIndexHtml(readFileSync(homeEntry, "utf8"), { filename: homeEntry });
  assert.deepEqual([...home.matchAll(/class="home-video-card" href="([^"]+)"/g)].map((match) => match[1]), catalog.map((work) => work.url));
  for (const work of catalog) assert.ok(home.includes(`src="${work.poster}"`));
  for (const key of ["title", "description", "kind", "software"]) assert.ok(home.includes(escapeHtml(catalog[0][key])));
  assert.ok(home.includes('class="video-more" href="/videos/"'));
  assert.ok(!/video-menu|infinite-menu|video-dialog|data-video-src|Flow 0/.test(home));
  assert.ok(home.includes("你可能喜欢这些"));
});

test("视频目录及已生成详情保留查询参数和标准地址，未知详情不回退", () => {
  const middleware = [];
  plugin.configureServer({ watcher: { add() {}, on() {} }, middlewares: { use(fn) { middleware.push(fn); } } });
  const request = { url: "/videos/?from=home" };
  middleware[1](request, {}, () => {});
  assert.equal(request.url, "/videos%20contents/?from=home");
  for (const work of catalog) {
    const detail = { url: `${work.url}?source=test` };
    middleware[1](detail, {}, () => {});
    assert.equal(detail.url, `/.generated/videos/${encodeURIComponent(work.id)}/index.html?source=test`);
    let redirect;
    middleware[0]({ url: `${work.url.slice(0, -1)}?source=test` }, {
      writeHead(status, headers) { redirect = { status, ...headers }; }, end() {},
    }, () => assert.fail("known detail must redirect"));
    assert.deepEqual(redirect, { status: 308, Location: `${work.url}?source=test` });
  }
  const unknown = { url: "/videos/missing/" };
  middleware[1](unknown, {}, () => {});
  assert.equal(unknown.url, "/videos/missing/");
  assert.equal(config.appType, "mpa");
  const bundle = {
    "videos contents/index.html": { fileName: "videos contents/index.html" },
    ".generated/videos/fixture-video/index.html": { fileName: ".generated/videos/fixture-video/index.html" },
  };
  plugin.generateBundle({}, bundle);
  assert.deepEqual(Object.keys(bundle).sort(), ["videos/fixture-video/index.html", "videos/index.html"]);
});

test("开发服务监听完成 JSON 的新增、修改及删除，其他上传文件不触发重新生成", async () => {
  const material = fileURLToPath(new URL("../../Material/videos", import.meta.url));
  let listener;
  let restarts = 0;
  const errors = [];
  const server = {
    watcher: {
      add(paths) { assert.deepEqual(paths, [material, fileURLToPath(new URL("../../Material/images", import.meta.url))]); },
      on(event, callback) { assert.equal(event, "all"); listener = callback; },
    },
    middlewares: { use() {} },
    restart: async () => { restarts++; },
    config: { logger: { error(message) { errors.push(message); } } },
  };
  plugin.configureServer(server);
  for (const event of ["add", "change", "unlink"]) await listener(event, join(material, "新作品", "project.json"));
  assert.equal(restarts, 3);
  for (const event of ["add", "change", "unlink"]) await listener(event, join(material, "..", "images", "新作品", "project.json"));
  assert.equal(restarts, 6);
  for (const [event, path] of [
    ["addDir", join(material, "新作品")],
    ["add", join(material, "新作品", "「本体」video.mp4")],
    ["change", join(material, "新作品", "视频上传许可.pages")],
    ["change", join(material, "新作品", "nested", "project.json")],
    ["change", join(material, "..", "other", "新作品", "project.json")],
  ]) await listener(event, path);
  assert.equal(restarts, 6);
  server.restart = async () => { throw new Error("scan failed"); };
  await listener("change", join(material, "新作品", "project.json"));
  assert.equal(errors.length, 1);
  assert.ok(errors[0].includes("scan failed"));
});
