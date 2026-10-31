import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import config from "../vite.config.js";
import { imageCatalog, imageCategories, loadImageProjects } from "../scripts/image-projects.js";
import { fileURLToPath } from "node:url";

const plugin = config.plugins.find((item) => item.name === "contents-pages");
const entry = config.build.rollupOptions.input.images;

test("美术目录与首页引用相同的全部本体、详情及顺序", () => {
  const catalog = imageCatalog(loadImageProjects(fileURLToPath(new URL("../../", import.meta.url))));
  const template = readFileSync(entry, "utf8");
  const html = plugin.transformIndexHtml(template, { filename: entry });
  const homeEntry = config.build.rollupOptions.input.main;
  const home = plugin.transformIndexHtml(readFileSync(homeEntry, "utf8"), { filename: homeEntry });
  assert.equal((html.match(/class="image-work"/g) || []).length, catalog.length);
  for (const work of catalog) {
    assert.ok(home.includes(`<strong>${work.title}</strong>`));
    assert.ok(home.includes(`src="${work.image}"`));
    assert.ok(home.includes(`href="${work.url}"`));
  }
  assert.deepEqual([...home.matchAll(/class="work-card" href="([^"]+)"/g)].map((match) => match[1]), catalog.map((work) => work.url));
  assert.ok(!/photo-copy|photo-card-swap|photo-controls|home-photo-info|work-0\d\.jpg/.test(home));
  for (const work of catalog) assert.ok(html.includes(`href="${work.url}"`));
  for (const category of Object.values(imageCategories)) assert.ok(html.includes(`data-filter="${category}"`));
  assert.deepEqual(JSON.parse(plugin.load("\0virtual:image-catalog").slice("export default ".length, -1)), catalog);
  assert.equal(plugin.resolveId("virtual:image-catalog"), "\0virtual:image-catalog");
  if (!catalog.length) {
    assert.ok(html.includes('class="images-empty">'));
    assert.ok(html.includes('class="images-pagination" hidden'));
  }
  assert.ok(!html.includes("<!-- image-works -->"));
  assert.ok(html.includes(`${String(catalog.length).padStart(2, "0")} 组作品`));
  assert.ok(!home.includes("<!-- home-image-works -->"));
  assert.ok(!home.includes('id="work-dialog"'));
  assert.ok(!html.includes('id="work-dialog"'));
  assert.equal(plugin.transformIndexHtml(home, { filename: "index.html" }), home);
});

test("开发路径重写保留查询参数，未知详情路径不被当作列表", () => {
  const middleware = [];
  plugin.configureServer({ watcher: { add() {}, on() {} }, middlewares: { use(fn) { middleware.push(fn); } } });
  for (const path of ["/images/", "/images/index.html"]) {
    const request = { url: `${path}?source=home` };
    let nextCalled = false;
    middleware[1](request, {}, () => { nextCalled = true; });
    assert.equal(request.url, `${path.replace("/images", "/images%20contents")}?source=home`);
    assert.ok(nextCalled);
  }
  const unknown = { url: "/images/missing/" };
  middleware[1](unknown, {}, () => {});
  assert.equal(unknown.url, "/images/missing/");
  let previewRedirect;
  plugin.configurePreviewServer({ middlewares: { use(fn) { previewRedirect = fn; } } });
  for (const handler of [middleware[0], previewRedirect]) {
    let redirect;
    handler({ url: "/images?source=home" }, {
      writeHead(status, headers) { redirect = { status, ...headers }; },
      end() {},
    }, () => assert.fail("redirect must end the request"));
    assert.deepEqual(redirect, { status: 308, Location: "/images/?source=home" });
  }
});

test("构建将 HTML 移到正式 images 地址，保留其他产物", () => {
  const page = { type: "asset", fileName: "images contents/index.html", source: "page" };
  const home = { type: "asset", fileName: "index.html", source: "home" };
  const detail = { type: "asset", fileName: ".generated/images/项目/index.html", source: "detail" };
  const bundle = { "images contents/index.html": page, "index.html": home, [detail.fileName]: detail };
  plugin.generateBundle({}, bundle);
  assert.equal(bundle["images/index.html"], page);
  assert.equal(page.fileName, "images/index.html");
  assert.ok(!("images contents/index.html" in bundle));
  assert.equal(bundle["index.html"], home);
  assert.equal(bundle["images/项目/index.html"], detail);
});
