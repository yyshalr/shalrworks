# shalrworks

[![Live Demo](https://img.shields.io/badge/Demo-opus.shalr.asia-111111?style=flat-square)](https://opus.shalr.asia/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=111111)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)

**多媒体内容管理与展示系统**——基于单个 Vite 多页面工程构建的视频与美术作品集站点。系统以结构化 `project.json` 与持久化媒体库驱动全站内容，实现首页精选展示、分类目录筛选与独立项目详情页的一体化生成与静态发布。

🌐 **在线演示**：[https://opus.shalr.asia](https://opus.shalr.asia/)

---

## 功能特性

- **单源数据与内容复用**
  - 所有美术与视频作品的元数据统一维护在 `Material/` 目录下的 `project.json` 中，通过 Vite 虚拟模块（`virtual:image-catalog` / `virtual:video-catalog`）向首页与分类页分发同一份排序与链接数据。
  - 同一项目仅维护唯一且稳定的 URL（`/images/<id>/` 或 `/videos/<id>/`），首页与目录共用同一详情入口，避免多处维护不一致。
- **分类展示与渐进交互**
  - **首页（`/`）**：集成 Video Works（Depth Carousel）、Photo Works（Bounce Cards）与 Contact（Gradient Waves）等交互组件，并支持浏览器原生跨文档淡入淡出转场。
  - **分类目录（`/images/`、`/videos/`）**：基于 Masonry 瀑布流按原图与封面真实比例自适应排布，支持多类别筛选、作品计数与空状态展示；视频目录自动探测本体时长并在 72 小时内为新批次标记「最新」。
  - **渐进增强与无障碍回退**：针对窄屏、`prefers-reduced-motion`（减少动态效果）与禁用脚本环境保留完整静态网格与原生跳转链接。
- **模板驱动的详情页自动生成**
  - 美术与视频分别维护共享详情模板（`main/Template contents/`），在开发启动与生产构建时自动校验字段与媒体引用、填充模板并生成独立详情页，自动计算全局序号与上一篇 / 下一篇导航。
  - 开发模式下监听 `Material/` 内 `project.json` 的新增、修改与删除，自动重新扫描并刷新页面。
- **持久化媒体库与轻量构建**
  - 第三方交互组件与动画库集中托管于根目录 `src/`，由 Vite 映射按需打包，不依赖外部 CDN。
  - 作品媒体持久存储于 `main/dist/assets/generated-*`，构建脚本仅清理与重建 HTML 及打包资源，不重复复制或清空媒体资产。

---

## 项目架构

### 引用逻辑

站点采用**单一 Vite 多页面工程**管理首页、分类列表与自动生成的详情页，页面跳转与数据引用链路如下：

```mermaid
flowchart LR
    subgraph Data["内容与资源层"]
        JSON["Material/{images,videos}/<br/>*/project.json"]
        MEDIA["main/dist/assets/<br/>generated-{images,videos}/&lt;id&gt;/"]
        LIB["src/<br/>GSAP · React Bits · morphicons"]
        TPL["main/Template contents/<br/>美术 / 视频共享模板"]
    end

    subgraph Build["Vite 构建与生成层 (main/)"]
        GEN["scripts/{image,video}-projects.js<br/>校验 · 探测媒体 · 填充模板"]
        VMOD["虚拟模块<br/>virtual:*-catalog"]
        HTML["main/.generated/<br/>自动生成详情 HTML"]
    end

    subgraph Pages["站点页面与访问路径"]
        HOME["首页 /<br/>Video Works · Photo Works · Contact (/#contact)"]
        LIST["分类目录<br/>/images/ · /videos/"]
        DETAIL["项目详情<br/>/images/&lt;id&gt;/ · /videos/&lt;id&gt;/"]
    end

    JSON --> GEN
    MEDIA --> GEN
    TPL --> GEN
    GEN --> VMOD
    GEN --> HTML
    LIB --> HOME
    LIB --> LIST
    VMOD --> HOME
    VMOD --> LIST
    HTML --> DETAIL
    HOME --> LIST
    HOME --> DETAIL
    LIST --> DETAIL
```

| 路由地址 | 页面职责 | 源码 / 生成位置 |
| --- | --- | --- |
| `/` | 首页主视觉、视频与美术精选、联系区块（`/#contact`） | `main/index.html` |
| `/images/` | 美术作品分类目录 | `main/images contents/index.html` |
| `/videos/` | 视频作品分类目录 | `main/videos contents/index.html` |
| `/images/<id>/` | 美术项目独立详情页（含本体、辅助图形与色板） | `main/.generated/images/<id>/index.html` |
| `/videos/<id>/` | 视频项目独立详情页（含播放器、封面与导出帧） | `main/.generated/videos/<id>/index.html` |

### 目录结构

```text
shalrworks/
├── main/                           # 主工程（单一 Vite 多页面应用）
│   ├── index.html                  # 首页入口
│   ├── images contents/            # 美术目录源码（构建映射为 /images/）
│   ├── videos contents/            # 视频目录源码（构建映射为 /videos/）
│   ├── Template contents/          # 共享详情页模板（内部预览，不直接公开）
│   │   ├── image Template/         # 美术详情模板
│   │   └── video Template/         # 视频详情模板
│   ├── scripts/                    # JSON 校验、媒体探测、模板生成与构建清理脚本
│   ├── src/                        # 页面业务脚本、组件挂载与样式
│   ├── public/assets/              # 首页静态资源、自托管字体与开发期媒体符号链接
│   ├── dist/                       # 构建输出目录（含持久化媒体库 assets/generated-*）
│   ├── tests/                      # 数据同步、媒体校验与构建映射测试
│   ├── package.json                # 依赖与 npm 脚本
│   └── vite.config.js              # 多页面入口、虚拟模块与路径映射配置
├── Material/                       # 作品元数据仓库（按分类存放 project.json）
│   ├── images/                     # 美术项目 JSON
│   └── videos/                     # 视频项目 JSON
├── src/                            # 手动维护的共享第三方库（GSAP、React Bits、morphicons 等）
├── design-previews/                # 页面视觉设计稿与参考素材（SVG / PNG / AI）
├── 主站.xmind                      # 站点页面结构与导航逻辑导图
├── 文件管理逻辑.xmind              # 目录组织、媒体存储与入库流程导图
├── 本机服务器指令.md               # 本机开发与预览服务器操作文档
├── LICENSE                         # MIT 开源许可证
└── README.md
```

### XMind 架构源文件

仓库根目录保留两份 XMind 源文件，记录了站点的页面信息架构与文件流转约定：

| 文件 | 说明 |
| --- | --- |
| [`主站.xmind`](./主站.xmind) | 主站页面层级、导航栏关系与首页/目录/详情跳转逻辑 |
| [`文件管理逻辑.xmind`](./文件管理逻辑.xmind) | 工程目录职责、持久化媒体库规则，以及作品入库与删除流程 |

---

## 快速开始

### 环境要求

- [Node.js](https://nodejs.org/) `^20.19.0` 或 `>=22.12.0`（Vite 7 要求）
- `npm`

### 1. 安装依赖

```bash
cd main
npm ci
```

### 2. 启动开发服务

```bash
npm run dev
```

启动后默认访问 `http://127.0.0.1:4173/`（实际地址以终端输出为准）。详细的本机启动、端口排查与停止操作见 [`本机服务器指令.md`](./本机服务器指令.md)。

### 3. 构建与本地预览

```bash
npm run build
npm run preview -- --port 4176
```

生产产物输出至 `main/dist/`，可直接部署至 Cloudflare Pages 等静态托管平台。

如需运行自动化测试（检查数据同步、媒体引用与构建输出），可在仓库根目录执行：

```bash
node --test main/tests/*.test.js
```

> [!IMPORTANT]
> `main/dist/assets/generated-images/` 与 `main/dist/assets/generated-videos/` 为项目的持久化媒体库。`vite.config.js` 已配置 `emptyOutDir: false` 以在构建时保护这两个目录，请勿手动删除整个 `main/dist/` 目录。

---

## 许可证

本项目原创源码及设计资源采用 [MIT License](./LICENSE) 授权。

项目中引用的第三方组件库与字体素材遵循其各自的原始许可证，详见 [`src/README.md`](./src/README.md) 与 [`main/public/assets/fonts/README.md`](./main/public/assets/fonts/README.md)。

第三方素材及依赖遵循其各自的原始许可证。