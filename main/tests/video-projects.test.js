import assert from "node:assert/strict";
import { copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import test from "node:test";
import ffprobeStatic from "ffprobe-static";
import { loadVideoProjects, prepareVideoProjects, videoCatalog } from "../scripts/video-projects.js";

const repository = fileURLToPath(new URL("../../", import.meta.url));
const example = join(repository, "main/tests/fixtures/video");
const upload = JSON.parse(readFileSync(join(example, "project.json"), "utf8"));
const original = { ...upload, assets: { video: "/assets/generated-videos/a/video.mp4", cover: "/assets/generated-videos/a/cover.png", stills: [1, 2, 3].map((n) => `/assets/generated-videos/a/still-${n}.png`) } };

function addMedia(root, id) {
  const destination = join(root, "main/dist/assets/generated-videos", id);
  mkdirSync(destination, { recursive: true });
  for (const [index, name] of [upload.assets.video, upload.assets.cover, ...upload.assets.stills].entries()) {
    const target = index === 0 ? "video.mp4" : index === 1 ? "cover.png" : `still-${index - 1}.png`;
    copyFileSync(join(example, name), join(destination, target));
  }
  return { video: `/assets/generated-videos/${id}/video.mp4`, cover: `/assets/generated-videos/${id}/cover.png`, stills: [1, 2, 3].map((n) => `/assets/generated-videos/${id}/still-${n}.png`) };
}

function fixture(t, records) {
  const root = mkdtempSync(join(tmpdir(), "shalr-video-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const template = join(root, "main/Template contents/video Template/index.html");
  mkdirSync(join(template, ".."), { recursive: true });
  copyFileSync(join(repository, "main/Template contents/video Template/index.html"), template);
  for (const record of records) {
    const folder = join(root, "Material/videos", record.folder || record.id);
    mkdirSync(folder, { recursive: true });
    const defaults = addMedia(root, record.id);
    const assets = record.assets ? JSON.parse(JSON.stringify(record.assets).replaceAll("/generated-videos/a/", `/generated-videos/${record.id}/`)) : defaults;
    writeFileSync(join(folder, "project.json"), JSON.stringify({ ...original, ...record, assets }));
  }
  return root;
}

test("视频使用指定英文路径，拒绝中文、网址和非法路径", (t) => {
  const root = fixture(t, [{ id: "custom-video", folder: "中文项目目录", title: "中文标题" }]);
  const metadata = join(root, "Material/videos/中文项目目录/project.json");
  assert.equal(loadVideoProjects(root)[0].url, "/videos/custom-video/");
  const data = JSON.parse(readFileSync(metadata, "utf8"));
  for (const id of ["", "中文", "Upper", "two words", "a/b", "../escape", "a%20b", "https://example.com", "-start", "end-", "two--dashes", "valid\n"]) {
    writeFileSync(metadata, JSON.stringify({ ...data, id }));
    assert.throws(() => loadVideoProjects(root), /id/);
  }
});

test("上传时间降序，同批名称 A–Z，顺序不依赖目录遍历", (t) => {
  const root = fixture(t, [
    { id: "a", title: "Alpha", uploadedAt: "2026-10-29T12:00:00Z" },
    { id: "z", title: "Zulu", uploadedAt: "2026-10-30T12:00:00Z" },
    { id: "b", title: "Bravo", uploadedAt: "2026-10-30T12:00:00Z" },
  ]);
  const projects = loadVideoProjects(root);
  assert.deepEqual(projects.map((p) => p.id), ["b", "z", "a"]);
  const inputs = prepareVideoProjects(root, projects);
  assert.equal(Object.keys(inputs).length, 3);
  const middle = readFileSync(inputs["video-z"], "utf8");
  assert.ok(middle.includes('<h1 id="film-title">Zulu</h1>'));
  assert.ok(middle.includes('class="film-project-nav"'));
  for (const id of ["b", "a"]) assert.ok(middle.includes(`href="/videos/${id}/"`));
  assert.ok(!existsSync(join(root, "main/public/assets/generated-videos/b/视频上传许可.docx")));
});

test("新增有效 JSON 会自动进入下一次扫描与生成，不需要修改列表代码", (t) => {
  const root = fixture(t, [{ id: "a", title: "Alpha" }]);
  assert.equal(loadVideoProjects(root).length, 1);
  const folder = join(root, "Material/videos/b");
  mkdirSync(folder);
  const assets = addMedia(root, "b");
  // An incomplete archive is not a ready project.
  assert.equal(loadVideoProjects(root).length, 1);
  writeFileSync(join(folder, "project.json"), JSON.stringify({ ...original, id: "b", title: "Bravo", assets }));
  const projects = loadVideoProjects(root);
  assert.equal(projects.length, 2);
  assert.ok(existsSync(prepareVideoProjects(root, projects)["video-b"]));
});

test("视频开发链接读取 dist，Material 只有 JSON，重新生成保留媒体", (t) => {
  const root = fixture(t, [{ id: "a", title: "Alpha" }]);
  const projects = loadVideoProjects(root);
  prepareVideoProjects(root, projects);
  for (const file of projects[0].files) {
    const link = join(root, "main/public/assets/generated-videos/a", file.name);
    assert.ok(lstatSync(link).isSymbolicLink());
    assert.ok(!isAbsolute(readlinkSync(link)));
    assert.equal(realpathSync(link), realpathSync(file.path));
  }
  const source = projects[0].files[1].path;
  const before = readFileSync(source);
  const changed = Buffer.concat([before, Buffer.from("link-test")]);
  writeFileSync(source, changed);
  assert.deepEqual(readFileSync(join(root, "main/public/assets/generated-videos/a", projects[0].files[1].name)), changed);
  writeFileSync(source, before);
  prepareVideoProjects(root, projects);
  assert.deepEqual(readFileSync(source), before);
});

test("所有导出帧保留在持久库和开发链接中，详情仅展示前三张", (t) => {
  const root = fixture(t, [{ id: "a" }]);
  const metadata = join(root, "Material/videos/a/project.json");
  const data = JSON.parse(readFileSync(metadata, "utf8"));
  const extra = "/assets/generated-videos/a/still-4.png";
  copyFileSync(join(example, upload.assets.stills[0]), join(root, "main/dist", extra.slice(1)));
  data.assets.stills.push(extra);
  writeFileSync(metadata, JSON.stringify(data));
  const projects = loadVideoProjects(root);
  assert.equal(projects[0].files.length, 6);
  assert.equal(projects[0].stills.length, 3);
  const inputs = prepareVideoProjects(root, projects);
  assert.equal((readFileSync(inputs["video-a"], "utf8").match(/<figure>/g) || []).length, 3);
  assert.ok(existsSync(join(root, "main/public", extra.slice(1))));
  assert.deepEqual(readdirSync(join(root, "Material/videos/a")), ["project.json"]);
});

test("删除项目后重建移除旧详情与媒体链接，并更新剩余作品编号和首尾导航", (t) => {
  const root = fixture(t, [{ id: "a", title: "Alpha" }, { id: "b", title: "Bravo" }]);
  prepareVideoProjects(root, loadVideoProjects(root));
  rmSync(join(root, "Material/videos/a"), { recursive: true });
  const remaining = loadVideoProjects(root);
  assert.deepEqual(remaining.map((work) => work.id), ["b"]);
  const inputs = prepareVideoProjects(root, remaining);
  assert.ok(!existsSync(join(root, "main/.generated/videos/a")));
  assert.ok(!existsSync(join(root, "main/public/assets/generated-videos/a")));
  const html = readFileSync(inputs["video-b"], "utf8");
  assert.ok(html.includes('class="film-position">01 / 01'));
  assert.equal((html.match(/data-film-url=""[^>]* disabled/g) || []).length, 2);
  assert.equal((html.match(/type="button" disabled/g) || []).length, 2);
  for (const file of remaining[0].files) assert.equal(realpathSync(join(root, "main/public/assets/generated-videos/b", file.name)), realpathSync(file.path));
});

test("缺帧、越界引用、无效时间、重复 ID 和不可读媒体均阻止生成", (t) => {
  for (const [changes, pattern] of [
    [{ summary: "" }, /summary/],
    [{ summary: undefined }, /summary/],
    [{ assets: { ...original.assets, stills: original.assets.stills.slice(0, 2) } }, /三张/],
    [{ assets: { ...original.assets, cover: "../../private.jpg" } }, /路径/],
    [{ uploadedAt: "2026-02-31T12:00:00Z" }, /UTC/],
    [{ year: -1 }, /年份/],
    [{ assets: { ...original.assets, video: "/assets/generated-videos/a/video.webm" } }, /不存在/],
  ]) {
    const root = fixture(t, [{ id: "a", ...changes }]);
    assert.throws(() => loadVideoProjects(root), pattern);
    assert.ok(!existsSync(join(root, "main/.generated")));
  }
  const duplicates = fixture(t, [{ id: "a", title: "Alpha" }, { id: "a", folder: "b", title: "Bravo" }]);
  assert.throws(() => loadVideoProjects(duplicates), /重名/);
  const unreadable = fixture(t, [{ id: "a" }]);
  writeFileSync(join(unreadable, "main/dist", original.assets.video.slice(1)), "not a video");
  assert.throws(() => loadVideoProjects(unreadable));
  const linked = fixture(t, [{ id: "a" }]);
  const metadata = join(linked, "Material/videos/a/project.json");
  const outside = join(linked, "private.json");
  writeFileSync(outside, readFileSync(metadata));
  rmSync(metadata);
  symlinkSync(outside, metadata);
  assert.throws(() => loadVideoProjects(linked), /普通文件/);
});

test("视频不再要求制作字段，独立总结只交付详情", (t) => {
  const root = fixture(t, [{ id: "a", creator: undefined }]);
  const projects = loadVideoProjects(root);
  assert.ok(projects[0].summary);
  for (const key of ["summary", "creator"]) assert.ok(!Object.hasOwn(videoCatalog(projects)[0], key));
  const html = readFileSync(prepareVideoProjects(root, projects)["video-a"], "utf8");
  assert.ok(!html.includes('制作'));
});

test("不覆盖未知生成目录，模板填充错误保留上一版产物", (t) => {
  const root = fixture(t, [{ id: "a" }]);
  const unknown = join(root, "main/public/assets/generated-videos");
  mkdirSync(unknown, { recursive: true });
  const sentinel = join(unknown, "keep.txt");
  writeFileSync(sentinel, "user file");
  const projects = loadVideoProjects(root);
  assert.throws(() => prepareVideoProjects(root, projects), /不属于/);
  assert.equal(readFileSync(sentinel, "utf8"), "user file");
  rmSync(unknown, { recursive: true });
  const input = prepareVideoProjects(root, projects)["video-a"];
  const before = readFileSync(input, "utf8");
  writeFileSync(join(root, "main/Template contents/video Template/index.html"), "{{unknownField}}");
  assert.throws(() => prepareVideoProjects(root, projects), /未知占位符/);
  assert.equal(readFileSync(input, "utf8"), before);
});

test("DOCX 导入器先验证素材，再写新格式 JSON，重名不覆盖", () => {
  execFileSync("python3", [join(repository, "main/tests/test_video_import.py")], {
    stdio: "pipe",
    env: { ...process.env, PATH: `${dirname(ffprobeStatic.path)}${delimiter}${process.env.PATH ?? ""}` },
  });
});
