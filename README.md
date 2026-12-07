<div align="center">

# 奇思妙想实验室作品站 · Opus（shalrworks）

**奇思妙想实验室的美术与视频作品集，内置构建时页面生成与本地素材入库工具**

以 `project.json` 作为单一数据源，通过 Vite 多页面构建自动生成首页、瀑布流作品目录与详情页，支持视频时长探测、分类筛选与低摩擦静态部署。

<p>
  <a href="./LICENSE"><img src="https://assets.shalr.asia/badges/mit.svg" alt="License: MIT" height="44"></a>
  <img src="https://assets.shalr.asia/badges/badge.svg?label=STATUS&value=Live&color=mint" alt="Status: Live" height="44">
  <img src="https://assets.shalr.asia/badges/react.svg" alt="Framework: React" height="44">
  <img src="https://assets.shalr.asia/badges/badge.svg?label=VERSION&value=v1.0.1&color=lavender" alt="Version: v1.0.1" height="44">
</p>

<p>
  简体中文 · <a href="./README.en.md">English</a>
</p>

<p>
  <a href="#效果展示">效果展示</a> ·
  <a href="#核心特性">核心特性</a> ·
  <a href="#页面路由">页面路由</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#兼容性与已知限制">兼容性与已知限制</a> ·
  <a href="#开源许可证">许可证</a>
</p>

<p>
  在线访问：<a href="https://opus.shalr.asia">https://opus.shalr.asia</a>
</p>

</div>

---

## 效果展示

<p align="center">
  <img src="./design-previews/shalrworks-main-demo.png" alt="Opus 作品站首页界面预览" width="100%">
</p>

> 上图为首页双区块界面预览（视频区与美术区）；更多目录与详情模板设计稿可查看 [`design-previews/`](./design-previews/)。

---

## 核心特性

- **单一数据源驱动多页生成**：美术与视频条目统一由 `Material/` 下的 `project.json` 与持久媒体库管理，Vite 构建时通过虚拟模块与共享 HTML 模板自动生成全部页面。
- **美术与视频双展示流**：
  - 美术详情页完整呈现主图、简介与意境、辅助图形、色板、项目资料及相邻作品切换。
  - 视频详情页集成带封面的原生视频播放器、增强播放控件、三张关键导出帧、自动探测的时长信息及相邻作品导航。
- **轻量局部交互**：在静态多页骨架上局部挂载 React 19、GSAP 与 React Bits 动效，兼顾首屏速度与细腻过渡；目录页支持分类筛选、作品计数与 72 小时「最新」标记。
- **本地视频入库辅助**：提供基于 Python 3 与 `ffprobe` 的命令行入库脚本，用于将新视频作品规范写入持久媒体库与 `project.json`。

---

## 页面路由

| 路径 | 页面说明 |
| --- | --- |
| `/` | 首页：主视觉视频、视频封面轮播、美术作品卡片与联系区 |
| `/images/` | 美术作品瀑布流目录、分类筛选与作品计数 |
| `/videos/` | 视频作品瀑布流目录、时长显示、分类筛选与最新标记 |
| `/images/<id>/` | 美术作品详情页（主图、色板、辅助图形、说明与上下篇导航） |
| `/videos/<id>/` | 视频作品详情页（视频播放、增强控件、导出帧与上下篇导航） |

---

## 快速开始

### 环境要求

- **Node.js**：`^20.19.0 || >=22.12.0`（Vite 7 构建环境要求）
- **Python 3**：运行完整自动化测试或执行视频 DOCX 入库脚本时需要

### 安装、开发与构建（在仓库根目录执行）

```bash
# 安装锁定依赖
npm --prefix main ci

# 启动本地开发服务（默认 http://127.0.0.1:4173/）
npm --prefix main run dev

# 生产构建（输出至 main/dist/）
npm --prefix main run build

# 预览生产构建产物
npm --prefix main run preview -- --port 4176 --strictPort

# 运行自动化测试（含 Python DOCX 入库测试）
node --test main/tests/*.test.js
```

### 视频入库命令（维护内容时使用）

```bash
npm --prefix main run import:videos -- "<上传素材目录>"
```

> **重要提醒**：`main/dist/assets/generated-images/` 与 `main/dist/assets/generated-videos/` 为 Git 跟踪的**持久作品媒体库**。项目构建脚本通过 `emptyOutDir: false` 自动保留这两处目录并重建其余输出；**切勿手动整目录删除 `main/dist/`**，否则会丢失构建所需的作品媒体文件。

### 静态部署（Cloudflare Pages）

| 配置项 | 值 |
| --- | --- |
| **Production branch** | `main` |
| **Build command** | `npm --prefix main ci && node --test main/tests/*.test.js && npm --prefix main run build` |
| **Build output directory** | `main/dist` |
| **Custom domain** | `opus.shalr.asia` |

> 当前主线沿用工程版本 `1.0.1`（包含 `v1.0.1` 标签之后的文档、许可与首页视觉更新）。

---

## 目录结构

```text
shalrworks/
├── main/
│   ├── vite.config.js          # 多页面构建与虚拟模块数据生成配置
│   ├── package.json            # 构建、预览与视频入库脚本
│   ├── scripts/                # 资源清理与构建辅助脚本
│   ├── tests/                  # Node 与 Python 自动化测试
│   └── dist/                   # 构建输出（含持久媒体库 generated-images / generated-videos）
├── Material/                   # 作品数据源（project.json 与文案素材）
├── src/                        # 仓内维护的动效与第三方组件源码
├── design-previews/            # 首页、目录与详情页界面设计稿
└── LICENSE
```

---

## 兼容性与已知限制

- **操作系统与检出限制**：页面构建会创建符号链接，且部分历史作品目录名包含 `|` 字符，在普通 Windows 文件系统下检出或构建可能受限；Apple Silicon 环境下随包提供的 `ffprobe-static` 为 x86_64 二进制，需系统具备运行该架构二进制的能力（或自行在 `PATH` 中提供 `ffprobe`）。
- **浏览器支持与降级**：作品卡片、页面链接与原生视频控件具备静态回退能力；分类筛选与「最新」标签依赖 JavaScript；联系区背景波纹依赖 WebGL 2；跨页转场依赖现代浏览器支持。
- **部署路径与单文件体积**：Vite `base` 固定为站点根路径 `/`，不支持挂载至子目录部署；所有公开静态资源与持久媒体均控制在 Cloudflare Pages 单文件 25 MiB 上限以内。

---

## 开源许可证

- **原创源码与设计资源**：本项目原创代码与设计资源采用 [MIT License](./LICENSE) 开源（`Copyright (c) 2026 shalr_jrsh`）。
- **第三方库、字体与作品素材**：
  - React Bits 组件遵循 **MIT + Commons Clause**（见 [`src/react-bits/LICENSE.md`](./src/react-bits/LICENSE.md)）。
  - GSAP 遵循 **GSAP Standard License**；morphicons 与仓内保留的 Three.js 源码遵循 **MIT**。
  - 思源黑体遵循 **SIL OFL 1.1**（见 [`main/public/assets/fonts/README.md`](./main/public/assets/fonts/README.md)）。
  - 收录的美术图片、视频及其中引用的外部素材，授权范围以各作品各自许可为准。

---

## 关于奇思妙想实验室

本项目为 **奇思妙想实验室（shalr's little laboratory）** 作品站：

- 实验室主站：[https://www.shalr.asia](https://www.shalr.asia)
- 作品站（opus）：[https://opus.shalr.asia](https://opus.shalr.asia)
- 事故站（error）：[https://error.shalr.asia](https://error.shalr.asia)
- 猫猫徽章服务：[https://assets.shalr.asia](https://assets.shalr.asia)
