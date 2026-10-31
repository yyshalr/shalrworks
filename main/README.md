# Main

网站主工程，当前包含主页、视频、美术和联系四个页内区块，计划部署到 `https://www.shalr.asia/`。

正式页面规划、工程约定和部署流程见 [项目说明](../README.md)。美术与视频列表、详情均已接入项目 JSON 自动生成。`images contents/`、`videos contents/` 保存列表源码，`Template contents/` 保存两类共享详情模板；模板可内部预览，填充后的临时详情作为正式构建入口。

- Vite base：`/`
- 页面入口：`index.html`、`images contents/index.html`、`videos contents/index.html`，以及生成的 `.generated/images/项目标识/index.html`、`.generated/videos/项目标识/index.html`；公开地址为 `/`、`/images/`、`/videos/` 及两类 `/类型/项目标识/` 详情。
- 运行库：根目录 `../src/` 中的 GSAP、React Bits 组件和 morphicons，由 Vite 映射导入；React / ReactDOM 19.3.1 由本工程 npm 锁文件管理。旧 Three.js 文件保留但不参与当前构建。
- 构建工具：Vite，通过本目录的 npm 配置管理
- 本地端口：`4173`

```bash
npm ci
npm run dev
npm run build
```

代码职责：

- `src/foundation.css`：全站思源黑体（本地 WOFF2 可变字体，覆盖首页、目录与两类详情模板）的唯一字体声明、全局变量、基础样式和 240ms 原生跨页淡入淡出；减少动态效果模式下不启用切页转场。
- `src/site.css` / `src/site.js`：首页、视频和联系区块，以及首页入场动画。
- `src/styles.css`：首页 Photo Works 居中卡片与静态回退样式。
- `src/main.js`：将 React 分别挂载到视频区 `#home-video-projects`、美术区 `#photo-bounce-cards` 与联系区 `#contact-waves`；联系背景使用 Gradient Waves。
- `src/video-works.jsx`：Depth Carousel 在右侧展示全部视频封面，左侧按 `design-previews/shalrworks-main-02.png` 及当前 Illustrator 同名 AI 显示所选项目的年份、标题、时长、简介、类别和软件；与 Contents 共用 `virtual:video-catalog` 顺序，选中卡片为普通详情链接。
- `src/photo-works.jsx`：复用 `virtual:image-catalog` 的全部项目与顺序，居中挂载 Bounce Cards，入屏时弹入，悬停／焦点展开，普通链接进入详情；窄屏、减少动态效果及无脚本时使用静态 HTML。
- `src/works.js`：旧演示数据，首页美术已不再引用；美术 Contents 改由 `scripts/image-projects.js` 读取项目 JSON，与详情共用正式本体。
- `src/images.css`：两类目录共用的布局与控件样式；`src/images.js` 局部挂载 React Bits Masonry，保留普通作品链接、筛选与无脚本 HTML 回退。
- `src/catalog-filters.js`：两类目录共用的分类筛选、数量和空状态；可选回调通知美术与视频目录更新 Masonry，原 HTML 卡片仍用于计数及无脚本回退。
- `Template contents/image Template/index.html`：按 `shalrworks-images-alpha.svg` 实现的共享美术详情模板，主图、意境、资料与两张辅助图位置保持原稿；填充项目 JSON 并引用独立素材，不使用示例裁切。
- `src/image-detail.css`：美术详情模板专用布局，复用基础字体与目录导航，不加载视频播放器代码。
- `Template contents/video Template/index.html`：按 `shalrworks-videos-alpha.svg` 实现的共享视频详情模板，由当前项目填充媒体、简介、总结与导航；模板自身不作为正式发布入口。
- `src/video-detail.css` / `src/video-detail.js`：全部视频详情共用的样式与原生播放器增强，不逐项目复制功能代码。
- `src/video-preview.js`：共用时长格式化，保留既有导入路径；旧首页弹窗实现与相应用例已删除。
- `src/videos.css` / `src/videos.js`：视频目录局部挂载同一 Masonry，显示 16:9 封面、时长及白色圆角三角形标记，保留筛选，封面进入自动生成详情；最新批次在 72 小时内显示“最新”。
- `tests/images.test.js` / `tests/videos.test.js` / `tests/video-detail.test.js` / `tests/image-detail.test.js`：内容同步、媒体引用、分类、开发与构建路径检查，运行 `node --test`。

Photo Works 使用 React Bits Bounce Cards，原左侧说明、Card Swap 与轮播控制条已移除。首页美术与 Contents 共用全部项目、本体及详情地址；图片完整显示、不裁切。600px 及以下、减少动态效果或无脚本时显示可进入详情的静态网格。共享 Card Swap、Glass Surface 与 morphicons 源码保留，Glass Surface 仍供视频详情使用；维护组件时对照 `../src/react-bits/README.md` 的来源和本地差异，保留许可证。

第三方库的来源、版本与维护方式见 [库目录说明](../src/README.md)，发布规则见 [部署说明书](../部署说明书.md)。源码分类目录使用空格，正式 URL 使用 `/images/`、`/videos/`，相关页面实现时必须同时补齐路径映射。

视频 JSON 契约、DOCX 导入及启动／构建生成方式见 [视频自动生成说明](<videos contents/README.md>)。生成 HTML 在 `.generated/videos/`，指向 dist 持久媒体库的相对媒体链接在 `public/assets/generated-videos/`，二者均不手动维护。

美术 JSON、八类映射和模板生成方式见 [美术自动生成说明](<images contents/README.md>)。生成 HTML 在 `.generated/images/`，指向 dist 持久媒体库的相对媒体链接在 `public/assets/generated-images/`；开发服务监听两类项目 JSON，最后写入 JSON 才触发完整入库。美术列表只展示已入库的 JSON 项目，现有视频抽帧测试素材用于验证完整引用链路；无有效项目时才显示空状态，不使用首页演示图填充。

首页 Video Works 的 Particles 与 Photo Works 的 Flux Lines 背景已移除；现有作品组件、主视觉背景视频和 Contact 的 Gradient Waves 保留。共享组件源码与导入别名仍保留，首页不加载这两种背景。


## 构建媒体存储

作品唯一媒体库为 `dist/assets/generated-images/id/` 与 `generated-videos/id/`，由 harness 交付，Material 每个项目目录只保留 JSON。JSON 的 assets 直接使用 `/assets/generated-类型/id/规范文件名`；`scripts/project-media.js` 验证类型、ID、角色文件名、扩展名、普通文件与路径边界。

`emptyOutDir: false` 与 `copyPublicDir: false` 防止 Vite 清空素材库或把开发链接复制回源文件。`scripts/build-assets.js` 在写 bundle 前只清理两个媒体目录之外的旧页面／打包资源，写 bundle 后复制普通 public 文件；开发 public 媒体链接由生成器重建并指向 dist。不再复制或建立 Material→dist 硬链接。

不得整体删除 dist、更改构建输出目录或重新启用默认清空／public 复制，配置检查会拒绝这些构建选项。备份和迁移须同时保存 Material JSON 与 dist 两个媒体库。删除项目要同时移走其 JSON 目录和媒体目录，构建不自动删持久媒体。完整 dist 仍可作为发布输入，线上未自动发布。
