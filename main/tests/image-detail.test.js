import assert from "node:assert/strict";
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import config from "../vite.config.js";
import { imageCatalog, imageTemplatePath, loadImageProjects, prepareImageProjects, renderImageDetail } from "../scripts/image-projects.js";

const repository = fileURLToPath(new URL("../../", import.meta.url));
const template = readFileSync(join(repository, imageTemplatePath), "utf8");
const original = {
  type: "image", id: "a", title: "Alpha", description: "项目自己的简介\n第二行", mood: "意境第一段\n\n意境第二段", category: "海报", year: 2026, creator: "Test", uploadedAt: "2026-10-30T12:00:00Z",
  assets: { image: "/assets/generated-images/a/image.jpg", graphic: "/assets/generated-images/a/graphic.jpg", palette: "/assets/generated-images/a/palette.jpg" },
};

function fixture(t, records = [original]) {
  const root = mkdtempSync(join(tmpdir(), "shalr-image-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(dirname(join(root, imageTemplatePath)), { recursive: true });
  writeFileSync(join(root, imageTemplatePath), template);
  for (const record of records) {
    const folder = join(root, "Material/images", record.folder || record.id);
    mkdirSync(folder, { recursive: true });
    const assets = Object.fromEntries(Object.entries(record.assets || original.assets).map(([role, ref]) => [role, ref.replace("/generated-images/a/", `/generated-images/${record.id}/`)]));
    const media = join(root, "main/dist/assets/generated-images", record.id);
    mkdirSync(media, { recursive: true });
    ["image", "graphic", "palette"].forEach((role, index) => copyFileSync(join(repository, `main/public/assets/images/work-0${index + 1}.jpg`), join(media, `${role}.jpg`)));
    writeFileSync(join(folder, "project.json"), JSON.stringify({ ...original, ...record, assets }));
  }
  return root;
}

test("美术使用指定英文路径，拒绝中文、网址和非法路径", (t) => {
  const root = fixture(t, [{ id: "custom-art", folder: "中文项目目录", title: "中文标题" }]);
  const metadata = join(root, "Material/images/中文项目目录/project.json");
  assert.equal(loadImageProjects(root)[0].url, "/images/custom-art/");
  const data = JSON.parse(readFileSync(metadata, "utf8"));
  for (const id of ["", "中文", "Upper", "two words", "a/b", "../escape", "a%20b", "https://example.com", "-start", "end-", "two--dashes", "valid\n"]) {
    writeFileSync(metadata, JSON.stringify({ ...data, id }));
    assert.throws(() => loadImageProjects(root), /id/);
  }
});

test("美术按上传时间及同批 A–Z 排序，序号与首尾导航以全部作品为准", (t) => {
  const root = fixture(t, [
    { id: "a", title: "Alpha", category: "海报", uploadedAt: "2026-10-29T12:00:00Z" },
    { id: "z", title: "Zulu", category: "网站" },
    { id: "b", title: "Bravo", category: "LOGO" },
  ]);
  const projects = loadImageProjects(root);
  assert.deepEqual(projects.map((p) => p.id), ["b", "z", "a"]);
  const inputs = prepareImageProjects(root, projects);
  const html = readFileSync(inputs["image-z"], "utf8");
  assert.ok(html.includes('class="art-index">02 / 03'));
  for (const neighbor of ["b", "a"]) assert.ok(html.includes(`href="/images/${neighbor}/"`));
  for (const id of ["b", "a"]) assert.equal((readFileSync(inputs[`image-${id}`], "utf8").match(/type="button" disabled/g) || []).length, 1);
  assert.equal((html.match(/<img /g) || []).length, 3);
  for (const asset of [projects[1].image, projects[1].graphic.src, projects[1].palette.src]) assert.ok(html.includes(`src="${asset}"`));
  assert.ok(!/\{\{|noindex|<script|work-0|art-element-sculpture|art-element-color/.test(html));
  assert.ok(html.includes('<p>意境第一段</p>'));
  assert.ok(html.includes('项目自己的简介<br />第二行'));
  const catalog = imageCatalog(projects);
  for (const field of ["graphic", "palette", "mood", "files", "assets"]) assert.ok(!JSON.stringify(catalog).includes(`"${field}"`));
  assert.ok(!existsSync(join(root, "main/public/assets/generated-images/z/project.json")));
});

test("美术许可文字被转义，内嵌模板标记不被二次替换，预览单独 noindex", (t) => {
  const root = fixture(t);
  const work = { ...loadImageProjects(root)[0], title: '<script>alert("x")</script>', description: '<img src=x onerror=alert(1)> {{year}}', mood: '<script>bad()</script>\n\n第二段' };
  const html = renderImageDetail(template, work, [work]);
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt; {{year}}'));
  assert.ok(!html.includes('<script>'));
  assert.ok(renderImageDetail(template, work, [work], true).includes('noindex'));
  assert.equal((html.match(/type="button" disabled/g) || []).length, 2);
  assert.throws(() => renderImageDetail(template, work, []), /全部作品/);
});

test("美术三类公开图片均为相对链接，重建只移除链接且保留原图", (t) => {
  const root = fixture(t);
  const projects = loadImageProjects(root);
  prepareImageProjects(root, projects);
  for (const file of projects[0].files) {
    const link = join(root, "main/public/assets/generated-images/a", file.name);
    assert.ok(lstatSync(link).isSymbolicLink());
    assert.ok(!isAbsolute(readlinkSync(link)));
    assert.equal(realpathSync(link), realpathSync(file.path));
    const before = readFileSync(file.path);
    prepareImageProjects(root, projects);
    assert.deepEqual(readFileSync(file.path), before);
  }
});

test("空目录及未完成归档不进入列表，最后写 JSON 后可自动扫描与生成", (t) => {
  const root = fixture(t);
  const metadata = join(root, "Material/images/a/project.json");
  rmSync(metadata);
  assert.deepEqual(loadImageProjects(root), []);
  writeFileSync(metadata, JSON.stringify(original));
  assert.ok(existsSync(prepareImageProjects(root, loadImageProjects(root))["image-a"]));
  const plugin = config.plugins.find((item) => item.name === "contents-pages");
  const preview = plugin.transformIndexHtml(template, { filename: join(repository, imageTemplatePath) });
  assert.ok(preview.includes('noindex'));
  assert.ok(!preview.includes('{{'));
  assert.ok(!Object.values(config.build.rollupOptions.input).some((path) => path.includes("Template contents")));
});

test("美术缺项、错误分类和时间、路径越界及损坏图片均阻止生成", (t) => {
  for (const [changes, pattern] of [
    [{ mood: "" }, /mood/], [{ category: "摄影" }, /分类/], [{ type: "video" }, /类型/],
    [{ uploadedAt: "2026-02-31T12:00:00Z" }, /UTC/], [{ id: "bad%id" }, /路径段/],
    [{ assets: { ...original.assets, graphic: "/assets/generated-images/a/graphic.png" } }, /不存在/],
    [{ assets: { ...original.assets, image: original.assets.palette } }, /路径/],
    [{ assets: { ...original.assets, palette: "../../private.jpg" } }, /路径/],
  ]) {
    const root = fixture(t, [{ ...original, ...changes }]);
    assert.throws(() => loadImageProjects(root), pattern);
    assert.ok(!existsSync(join(root, "main/.generated")));
  }
  const broken = fixture(t);
  writeFileSync(join(broken, "main/dist", original.assets.image.slice(1)), "not an image");
  assert.throws(() => loadImageProjects(broken));
  const linked = fixture(t);
  const metadata = join(linked, "Material/images/a/project.json");
  const outside = join(linked, "private.json");
  writeFileSync(outside, readFileSync(metadata)); rmSync(metadata); symlinkSync(outside, metadata);
  assert.throws(() => loadImageProjects(linked), /普通文件/);
});

test("美术重复标识、重复标题及与视频同名均停止，不覆盖未知输出目录", (t) => {
  for (const records of [
    [{ id: "a", title: "Alpha" }, { id: "a", folder: "b", title: "Bravo" }],
    [{ id: "a", title: "Same" }, { id: "b", title: "Same" }],
  ]) assert.throws(() => loadImageProjects(fixture(t, records)), /重名/);
  const root = fixture(t);
  mkdirSync(join(root, "Material/videos/Alpha"), { recursive: true });
  assert.throws(() => loadImageProjects(root), /重名/);
  rmSync(join(root, "Material/videos/Alpha"), { recursive: true });
  const projects = loadImageProjects(root);
  const unknown = join(root, "main/public/assets/generated-images");
  mkdirSync(unknown, { recursive: true }); writeFileSync(join(unknown, "keep.txt"), "user data");
  assert.throws(() => prepareImageProjects(root, projects), /不属于/);
  assert.equal(readFileSync(join(unknown, "keep.txt"), "utf8"), "user data");
  rmSync(unknown, { recursive: true });
  const input = prepareImageProjects(root, projects)["image-a"];
  const before = readFileSync(input, "utf8");
  writeFileSync(join(root, imageTemplatePath), "{{unknownField}}");
  assert.throws(() => prepareImageProjects(root, projects), /未知占位符/);
  assert.equal(readFileSync(input, "utf8"), before);
});
