# 美术列表与自动生成

`/images/` 从 `Material/images/*/project.json` 读取正式项目，卡片只引用本体并进入 `/images/项目标识/`。详情共用 `main/Template contents/image Template/index.html`，分别展示本体、辅助图形和色板；简介与意境来自当前项目，不再借用首页演示文案。首页精选仍由用户指定，本轮保留原数据。

## 入库与 JSON 契约

harness 只读上传许可，先完成重名、必填字段及三类素材检查，再交付媒体到 `main/dist/assets/generated-images/id/`；不复制许可，不修改外部上传原件。目标摘要／解码验证通过后，Material 目录最后写入 `project.json`，正式读取成功后清理其中本次暂存的媒体，只保留 JSON。字段示例均需替换成真实项目值：

```json
{
  "type": "image",
  "id": "forest-echo",
  "uploadedAt": "2026-10-30T14:00:00.000Z",
  "title": "项目标题",
  "description": "许可中的简介，可保留换行",
  "mood": "许可中的意境，空行分段",
  "category": "海报",
  "year": 2026,
  "creator": "许可中的制作",
  "assets": {
    "image": "/assets/generated-images/forest-echo/image.jpg",
    "graphic": "/assets/generated-images/forest-echo/graphic.png",
    "palette": "/assets/generated-images/forest-echo/palette.png"
  }
}
```

- `id` 直接读取许可的“希望展示的域名”，仅允许小写英文字母、数字和单连字符分词（如 `alice-idle`）；不接受中文、空格、完整网址、斜杠、百分号或首尾／连续连字符。缺项、未填写提示或同类型 ID 重名时停止，不按标题兜底、不自动改名。站点域名不变，中文标题和素材目录名不变；ID 确定后保持稳定。生成 `/images/id/`，例如 `/images/forest-echo/`。
- `uploadedAt` 为首次入库的真实 UTC ISO 时间，结尾为 `Z`。新上传在前，同批名称 A–Z；同次上传共用一个批次时间，重新构建不刷新时间。
- `title`、`description`、`mood`、`creator` 均为许可中的非空文字，拒绝未填写提示。`year` 为非负整数；文字作为文本转义，不能插入任意 HTML。简介换行保留为换行，意境空行分段。
- `category` 填许可中实际选定的中文分类：LOGO、海报、画册、折页、包装、杂志、概念、网站；网站分别映射为 `logo/poster/album/brochure/packaging/magazine/concept/website`。
- `assets` 的三个路径分别对应一张本体、辅助图形和色板，输入以精确前缀识别，JSON 直接写当前项目 `/assets/generated-images/id/image.ext`、`graphic.ext`、`palette.ext` 站内地址，真实文件位于 main/dist；拒绝旧相对路径、跨项目地址和符号链接；当前支持 JPG/JPEG、PNG、WebP、AVIF。图片尺寸由真实素材读取，不手填。不以本体裁切代替辅助图形或色板。
- 无 JSON 的目录不进入列表；无有效项目时显示空状态。已写 JSON 但数据无效、重名、路径越界或素材不可读时停止生成，不回退到演示数据。

## 页面与生成边界

- `main/scripts/image-projects.js` 负责读取、校验、排序、模板填充与输出。复用视频读取器已有的媒体探测及 HTML 转义，沿用同一 Vite 多页面工程，不新增依赖或生成框架。
- 列表复用 Masonry、分类、计数、原有入场及悬停交互；分类扩为八类，小屏换行。卡片使用本体实际比例，无 JavaScript 时保留完整卡片和普通详情链接。列表数据不携带辅助图形、色板或许可资料，也不请求这些详情图片。
- 详情不新增 JavaScript、灯箱或轮播。三张图片保留普通原图链接；沿用现有列宽，高度按原图比例向下展开并完整显示，去掉旧的演示裁切。`01 / 06` 表示全部作品序列的位置和总数；前后导航同样按全部序列，首尾原生禁用，不随筛选改变。
- 开发服务监听两类项目 `project.json` 的新增、修改和删除，自动重新扫描、生成和刷新。务必先复制并验证素材，最后写 JSON；只替换素材而不更新 JSON 不触发扫描。校验失败保留上一版产物并报错，修正 JSON 后重试。
- 临时 HTML 位于 `main/.generated/images/项目标识/index.html`；`main/public/assets/generated-images/项目标识/` 只建立指向 `main/dist/assets/generated-images/` 中三张图片的相对文件符号链接，不复制图片实体，不含许可或 JSON。这两处是生成器拥有的缓存，不手动维护。未知输出目录或模板错误会停止，不能覆盖用户文件。
- 构建详情输出为 `main/dist/images/项目标识/index.html`；构建直接保留已有 dist 持久媒体，Material 不再保留媒体；详见[构建媒体存储](../README.md#构建媒体存储)。发布不依赖本机 Material 路径。内部模板不进入正式发布，预览使用当前首个有效项目并保留 `noindex`；无项目时说明暂无可预览数据。
- 线上仍需重新构建并部署完整 `main/dist/`，本地监听不等于线上发布。

## 验证与复用

从仓库根目录执行 `node --test main/tests/*.test.js` 和 `npm --prefix main run build`。隔离样例覆盖排序、全局编号与首尾导航、三类独立引用、文本转义、坏数据停止、路径保护和输出保护；真实页面另用浏览器检查。当前 `Material/images` 已有用户授权的视频抽帧测试项目；本体、裁切辅助图形及提取色板均为测试数据，不视为正式美术上传。

复用结论：**compose**，延续本项目已验证的视频生成方式，以 [Vite 多页面构建](https://vite.dev/guide/build.html#multi-page-app)、[插件接口](https://vite.dev/guide/api-plugin.html) 和 [Node 文件 API](https://nodejs.org/api/fs.html) 接入美术；未引入另一套模板引擎、站点框架或独立监听器。

| 核对维度 | 决定 |
| --- | --- |
| 来源 | 本地 Vite 7.3.7、视频生成器、Node 文件 API 与本机 ffprobe；2026-10-30 核对源码和官方文档 |
| 许可 | 沿用现有依赖许可，无新增包或第三方实现拷贝 |
| 权限 | 只读项目资料／素材，写生成器拥有的两处缓存；不修改原件，不发布 |
| 文件树 | 读取器、模板、Vite 入口和测试均在 main；JSON 契约公开于本说明，不依赖交接文件 |
| 维护 | 随项目手动维护；复用原锁文件、现有库和媒体探测，无单独升级通道 |
| 适配 | 保留原美术模板与 Masonry，新增八类、独立素材引用、详情与监听；首页精选留待用户指定 |
| 成本 | 无新增服务和依赖；媒体探测及少量链接元数据；dist 为唯一持久媒体库，构建不复制、不清空作品素材 |
| 停止边界 | 缺 JSON 跳过；坏数据、重名、未知模板字段和非本生成器目录停止，不宣称部署完成 |
