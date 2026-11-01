import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import config from "../vite.config.js";
import { loadVideoProjects, renderVideoDetail } from "../scripts/video-projects.js";
import { formatDuration } from "../src/video-preview.js";

const root = fileURLToPath(new URL("../../", import.meta.url));
const projects = loadVideoProjects(root);
const template = readFileSync(new URL("../Template contents/video Template/index.html", import.meta.url), "utf8");

test("详情播放器共用时长格式，兼容无效元数据及长片", () => {
  for (const [seconds, expected] of [[0, "00:00"], [5.772433, "00:05"], [65.9, "01:05"], [3601, "1:00:01"], [NaN, null], [Infinity, null], [-1, null]]) assert.equal(formatDuration(seconds), expected);
});

test("同一视频模板填充全部项目，初始封面对应项目并保留本体和三个导出帧", () => {
  projects.forEach((work, index) => {
    const html = renderVideoDetail(template, work, projects);
    assert.ok(!html.includes("{{"));
    assert.ok(!html.includes("noindex"));
    assert.ok(html.includes(`poster="${work.poster}"`));
    assert.ok(!html.includes("autoplay"));
    assert.ok(html.includes(`<h1 id="film-title">${work.title}</h1>`));
    assert.ok(html.includes(`src="${work.src}"`));
    assert.ok(html.includes(`width="${work.files[0].width}" height="${work.files[0].height}"`));
    assert.ok(html.includes(work.description));
    assert.ok(html.includes(work.summary.split("\n")[0]));
    assert.ok(html.includes(`${String(index + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`));
    assert.ok(html.includes(`VIDEO WORKS / ${work.year}`));
    assert.equal((html.match(/<figure>/g) || []).length, 3);
    assert.equal((html.match(/class="film-project-nav"/g) || []).length, 1);
    assert.ok(!html.includes('<dt>制作</dt>'));
    assert.ok(!html.includes('<dt>年份</dt>'));
    for (const neighbor of [projects[index - 1], projects[index + 1]].filter(Boolean)) assert.ok(html.includes(`href="${neighbor.url}"`));
    const controls = [...html.matchAll(/<button\b[^>]*data-film-project="(-?1)"[^>]*>/g)];
    assert.equal(controls.length, 2);
    for (const [tag, direction] of controls) {
      const neighbor = projects[index + Number(direction)];
      assert.ok(tag.includes(`data-film-url="${neighbor?.url || ""}"`));
      assert.equal(/\sdisabled(?:\s|>)/.test(tag), !neighbor);
    }
    assert.equal((html.match(/type="button" disabled/g) || []).length, Number(index === 0) + Number(index === projects.length - 1));
    for (const still of work.stills) assert.ok(html.includes(`src="${still.src}"`));
    for (const link of ["/", "/videos/", "/images/", "/#contact"]) assert.ok(html.includes(`href="${link}"`));
    assert.ok(Object.hasOwn(config.build.rollupOptions.input, `video-${work.id}`));
  });
  assert.ok(renderVideoDetail(template, projects[0], projects, true).includes("noindex"));
  assert.ok(!Object.values(config.build.rollupOptions.input).some((path) => path.includes("Template contents")));
});

test("许可字段仅作为文本填充，不执行 HTML 或二次替换模板标记", () => {
  const work = { ...projects[0], title: '<script>alert("x")</script>', description: '简介首行\n<img src=x onerror=alert(1)> {{audio}}', summary: '总结首行\n<script>bad()</script> {{year}}' };
  const html = renderVideoDetail(template, work, projects);
  assert.ok(!html.includes('<script>alert("x")'));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("&lt;img src=x onerror=alert(1)&gt; {{audio}}"));
  assert.ok(html.includes('<p class="film-intro">简介首行<br />&lt;img'));
  assert.ok(html.includes('<p class="film-summary">总结首行<br />&lt;script&gt;bad()&lt;/script&gt; {{year}}</p>'));
  assert.throws(() => renderVideoDetail(template, work, []), /全部作品/);
  assert.equal((renderVideoDetail(template, work, [work]).match(/type="button" disabled/g) || []).length, 2);
  assert.equal((renderVideoDetail(template, work, [work]).match(/data-film-url=""[^>]* disabled/g) || []).length, 2);
});

test("详情预留本体画幅，不使用封面的宽高", () => {
  const work = { ...projects[0], width: 1200, height: 1200, videoWidth: 1080, videoHeight: 1920 };
  const html = renderVideoDetail(template, work, projects);
  assert.ok(/<video\b[^>]*width="1080" height="1920"/.test(html));
});
